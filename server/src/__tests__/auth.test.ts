import request from "supertest";
import { buildApp } from "../app";

const app = buildApp();

describe("Auth flow", () => {
  it("register → login → /me → refresh → logout", async () => {
    // register (uses your real hashing & validations)
    const reg = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "Admin",
        email: "admin@demo.io",
        password: "Admin@123",
        role: "admin",
      })
      .expect(201);

    expect(reg.body.accessToken).toBeDefined();

    // login
    const login = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "admin@demo.io", password: "Admin@123" })
      .expect(200);

    const accessToken = login.body.accessToken as string;
    const cookies = login.headers["set-cookie"];
    expect(accessToken).toBeDefined();
    expect(cookies).toBeDefined();

    // /me (protected)
    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);

    expect(me.body.user.email).toBe("admin@demo.io");

    // refresh (uses refresh cookie)
    const refresh = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", cookies)
      .expect(200);

    expect(refresh.body.accessToken).toBeDefined();

    // logout (clears refresh cookie)
    await request(app)
      .post("/api/v1/auth/logout")
      .set("Cookie", cookies)
      .expect(204);
  });
});
