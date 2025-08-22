import request from "supertest";
import { buildApp } from "../app";

const app = buildApp();

async function registerAndLogin(email: string, password: string, role: "admin" | "agent" | "user") {
  await request(app).post("/api/v1/auth/register").send({ name: "T", email, password, role }).expect(201);
  const login = await request(app).post("/api/v1/auth/login").send({ email, password }).expect(200);
  return login.body.accessToken as string;
}

describe("Tickets: create, RBAC, assign & reply", () => {
  it("user creates; user vs agent visibility; assign & resolve by agent", async () => {
    const agentToken = await registerAndLogin("agent@demo.io", "Agent@123", "agent");
    const userAToken = await registerAndLogin("user@demo.io", "User@123", "user");
    const userBToken = await registerAndLogin("user2@demo.io", "User@123", "user");

    // userA creates a ticket
    const create = await request(app)
      .post("/api/v1/tickets")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        title: "Refund double charge",
        description: "I was charged twice on my invoice, please help.",
        attachments: [],
      })
      .expect(201);

    const ticketId = create.body._id as string;
    expect(ticketId).toBeDefined();

    // userB cannot fetch userA's ticket (should be 403 or 404 depending on your policy)
    const otherGet = await request(app)
      .get(`/api/v1/tickets/${ticketId}`)
      .set("Authorization", `Bearer ${userBToken}`);

    expect([403, 404]).toContain(otherGet.status);

    // userA can list own tickets (expect at least 1)
    const listOwn = await request(app)
      .get("/api/v1/tickets")
      .set("Authorization", `Bearer ${userAToken}`)
      .expect(200);

    expect(Array.isArray(listOwn.body.items || listOwn.body)).toBe(true);

    // agent can list ALL tickets
    const listAll = await request(app)
      .get("/api/v1/tickets")
      .set("Authorization", `Bearer ${agentToken}`)
      .expect(200);

    const itemsAll = (listAll.body.items || listAll.body) as any[];
    expect(itemsAll.length).toBeGreaterThan(0);

    // fetch agent id via /auth/me
    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${agentToken}`)
      .expect(200);

    const agentId = me.body.user.sub as string;
    expect(agentId).toBeDefined();

    // user cannot assign (403)
    await request(app)
      .post(`/api/v1/tickets/${ticketId}/assign`)
      .set("Authorization", `Bearer ${userAToken}`)
      .send({ assigneeId: agentId })
      .expect(403);

    // agent assigns to self (200)
    const assign = await request(app)
      .post(`/api/v1/tickets/${ticketId}/assign`)
      .set("Authorization", `Bearer ${agentToken}`)
      .send({ assigneeId: agentId })
      .expect(200);

    expect(assign.body.assignee || assign.body.ticket?.assignee).toBe(agentId);

    // agent replies & resolves (200)
    const reply = await request(app)
      .post(`/api/v1/tickets/${ticketId}/reply`)
      .set("Authorization", `Bearer ${agentToken}`)
      .send({
        message: "Refund initiated. This ticket is resolved.",
        action: "resolve", // your controller may use this to set status
      })
      .expect(200);

    const t = reply.body.ticket || reply.body;
    expect(t.status).toBe("resolved");
  });
});
