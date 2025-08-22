import request from "supertest";
import { buildApp } from "../app";
import { Article } from "../models/Article"; // so we can ensure text index

const app = buildApp();

async function registerAndLogin(email: string, password: string, role: "admin" | "agent" | "user") {
  // register
  await request(app)
    .post("/api/v1/auth/register")
    .send({ name: "T", email, password, role })
    .expect(201);

  // login
  const login = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password })
    .expect(200);

  return login.body.accessToken as string;
}

describe("KB (admin CRUD + keyword search)", () => {
  beforeAll(async () => {
    // make sure $text index exists for in-memory Mongo
    await Article.syncIndexes().catch(() => void 0);
  });

  it("user cannot create; admin can create; search returns results", async () => {
    const adminToken = await registerAndLogin("admin@demo.io", "Admin@123", "admin");
    const userToken  = await registerAndLogin("user@demo.io",  "User@123",  "user");

    // user tries to create -> 403
    await request(app)
      .post("/api/v1/kb")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Refund policy (user attempt)",
        body: "Users should not be able to create KB entries",
        tags: ["billing"],
        status: "published",
      })
      .expect(403);

    // admin creates -> 201
    const create = await request(app)
      .post("/api/v1/kb")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Refund policy",
        body: "You can request a refund within 30 days. Billing and invoice details included.",
        tags: ["billing", "refund"],
        status: "published",
      })
      .expect(201);

    expect(create.body).toBeDefined();
    expect(create.body.title).toMatch(/refund/i);

    // user searches -> 200 with at least one result
    const search = await request(app)
      .get("/api/v1/kb")
      .set("Authorization", `Bearer ${userToken}`)
      .query({ query: "refund" })
      .expect(200);

    // adjust if your controller returns a different shape
    const results = Array.isArray(search.body.results) ? search.body.results : search.body;
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    expect((results[0].title || "").toLowerCase()).toContain("refund");
  });
});
