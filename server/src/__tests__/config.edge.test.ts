import request from "supertest";
import { buildApp } from "../app";
import { Config } from "../models/Config";

const app = buildApp();

async function registerAndLogin(
  email: string,
  password: string,
  role: "admin" | "agent" | "user"
) {
  await request(app)
    .post("/api/v1/auth/register")
    .send({ name: "T", email, password, role })
    .expect(201);
  const login = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password })
    .expect(200);
  return login.body.accessToken as string;
}

describe("Config edge cases", () => {
  beforeEach(async () => {
    // ensure a config doc exists so GET never returns null
    await Config.findOneAndUpdate(
      {},
      { autoCloseEnabled: false, confidenceThreshold: 0.7, slaHours: 24 },
      { upsert: true, new: true }
    );
  });

  it("GET /config without token -> 401", async () => {
    await request(app).get("/api/v1/config").expect(401);
  });

  it("PUT /config as agent -> 403 (admin-only)", async () => {
    const agentToken = await registerAndLogin(
      "agent@demo.io",
      "Agent@123",
      "agent"
    );

    await request(app)
      .put("/api/v1/config")
      .set("Authorization", `Bearer ${agentToken}`)
      .send({ confidenceThreshold: 0.75 })
      .expect(403);
  });

  it("PUT /config with invalid body -> 400", async () => {
    const adminToken = await registerAndLogin(
      "admin@demo.io",
      "Admin@123",
      "admin"
    );

    // assuming Zod validation: confidenceThreshold must be number between 0..1
    await request(app)
      .put("/api/v1/config")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ confidenceThreshold: "not-a-number" })
      .expect(400);
  });
});
