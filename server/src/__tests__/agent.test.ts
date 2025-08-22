import request from "supertest";
import { buildApp } from "../app";

const app = buildApp();

async function registerAndLogin(email: string, password: string, role: "admin" | "agent" | "user") {
  await request(app).post("/api/v1/auth/register").send({ name: "T", email, password, role }).expect(201);
  const login = await request(app).post("/api/v1/auth/login").send({ email, password }).expect(200);
  return login.body.accessToken as string;
}

describe("Agent endpoints: re-triage idempotency", () => {
  it("POST /api/v1/agent/triage/:ticketId returns 202 and dedupes with the same Idempotency-Key", async () => {
    const agentToken = await registerAndLogin("agent@demo.io", "Agent@123", "agent");
    const userToken  = await registerAndLogin("user@demo.io",  "User@123",  "user");

    // user creates a ticket
    const created = await request(app)
      .post("/api/v1/tickets")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ title: "Login error", description: "Blank screen after login", attachments: [] })
      .expect(201);

    const ticketId = created.body._id as string;

    // same idempotency key used twice
    const key = "11111111-2222-3333-4444-555555555555";

    const r1 = await request(app)
      .post(`/api/v1/agent/triage/${ticketId}`)
      .set("Authorization", `Bearer ${agentToken}`)
      .set("Idempotency-Key", key)
      .expect(202);

    expect(r1.body.queued).toBe(true);

    const r2 = await request(app)
      .post(`/api/v1/agent/triage/${ticketId}`)
      .set("Authorization", `Bearer ${agentToken}`)
      .set("Idempotency-Key", key)
      .expect(202);

    // controller should mark deduped=true on second call
    expect(r2.body.deduped).toBe(true);
  });
});
