import request from "supertest";
import { buildApp } from "../app";

const app = buildApp();

describe("Auth edge cases", () => {
  it("registering the same email twice returns 409 EMAIL_IN_USE", async () => {
    const body = {
      name: "U",
      email: "dup@demo.io",
      password: "User@123",
      role: "user",
    };

    await request(app).post("/api/v1/auth/register").send(body).expect(201);

    const dup = await request(app)
      .post("/api/v1/auth/register")
      .send(body)
      .expect(409);

    const code = dup.body?.error?.code || dup.body?.code;
    expect(code).toBe("EMAIL_IN_USE");
  });

  it("login with wrong password returns 401 INVALID_CREDENTIALS", async () => {
    // register
    await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "U",
        email: "wrong@demo.io",
        password: "User@123",
        role: "user",
      })
      .expect(201);

    const bad = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "wrong@demo.io", password: "WrongPass1!" })
      .expect(401);

    const code = bad.body?.error?.code || bad.body?.code;
    expect(code).toBe("INVALID_CREDENTIALS");
  });

  it("GET /auth/me without Authorization returns 401", async () => {
    await request(app).get("/api/v1/auth/me").expect(401);
  });

  it("POST /auth/refresh without cookie returns 401", async () => {
    await request(app).post("/api/v1/auth/refresh").expect(401);
  });

  it("refresh after logout stays 401 (using the expired cookie from logout response)", async () => {
    // register + login to obtain refresh cookie
    const reg = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "A",
        email: "a@demo.io",
        password: "Admin@123",
        role: "admin",
      })
      .expect(201);

    const login = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "a@demo.io", password: "Admin@123" })
      .expect(200);

    const freshCookie = login.headers["set-cookie"];
    expect(freshCookie).toBeDefined();

    // logout returns an expired cookie (Max-Age=0)
    const logout = await request(app)
      .post("/api/v1/auth/logout")
      .set("Cookie", freshCookie)
      .expect(204);

    const expiredCookie = logout.headers["set-cookie"]; // send back what server set on logout
    // refresh with expired cookie -> 401
    await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", expiredCookie || freshCookie) // prefer expired; fallback to original still should 401 if server checks
      .expect(401);
  });
});
