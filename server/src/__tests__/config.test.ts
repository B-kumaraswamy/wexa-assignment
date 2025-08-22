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

describe("Config endpoints", () => {
  it("any authed user (user/agent/admin) can GET; only admin can PUT", async () => {
    const adminToken = await registerAndLogin(
      "admin@demo.io",
      "Admin@123",
      "admin"
    );
    const agentToken = await registerAndLogin(
      "agent@demo.io",
      "Agent@123",
      "agent"
    );
    const userToken = await registerAndLogin(
      "user@demo.io",
      "User@123",
      "user"
    );

    await Config.findOneAndUpdate(
      {},
      { autoCloseEnabled: false, confidenceThreshold: 0.7, slaHours: 24 },
      { upsert: true, new: true }
    );

    // GET as user
    const getUser = await request(app)
      .get("/api/v1/config")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);
    expect(getUser.body?.config ?? getUser.body).toBeTruthy();

    // GET as agent
    const getAgent = await request(app)
      .get("/api/v1/config")
      .set("Authorization", `Bearer ${agentToken}`)
      .expect(200);
    expect(getAgent.body?.config ?? getAgent.body).toBeTruthy();

    // GET as admin
    const getAdmin = await request(app)
      .get("/api/v1/config")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect(getAdmin.body?.config ?? getAdmin.body).toBeTruthy();

    // PUT as user -> forbidden
    await request(app)
      .put("/api/v1/config")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ confidenceThreshold: 0.8 })
      .expect(403);

    // PUT as agent -> forbidden
    await request(app)
      .put("/api/v1/config")
      .set("Authorization", `Bearer ${agentToken}`)
      .send({ confidenceThreshold: 0.8 })
      .expect(403);

    // PUT as admin -> ok
    const upd = await request(app)
      .put("/api/v1/config")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ confidenceThreshold: 0.8 })
      .expect(200);

    expect(upd.body.confidenceThreshold).toBe(0.8);
  });
});
