import request from "supertest";
import { buildApp } from "../app";

const app = buildApp();

describe("Health endpoints", () => {
  it("should return ok on /healthz", async () => {
    const res = await request(app).get("/healthz");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it("should return ready on /readyz", async () => {
    const res = await request(app).get("/readyz");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ready: true });
  });
});
