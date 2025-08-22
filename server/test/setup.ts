
// import bcrypt from "bcryptjs";
// import { MongoMemoryServer } from "mongodb-memory-server";
// import mongoose from "mongoose";
// import request from "supertest";
// import { app } from "../src/app"; // your express app export
// import { User } from "../src/models/User";

// let mongo: MongoMemoryServer;

// beforeAll(async () => {
//   mongo = await MongoMemoryServer.create();
//   const uri = mongo.getUri();
//   await mongoose.connect(uri);
// });

// afterAll(async () => {
//   await mongoose.disconnect();
//   if (mongo) await mongo.stop();
// });

// afterEach(async () => {
//   const { collections } = mongoose.connection;
//   for (const name of Object.keys(collections)) {
//     await collections[name].deleteMany({});
//   }
// });

// // ---------- helpers ----------
// export async function registerAndLogin(
//   email: string,
//   password: string,
//   role: "user" | "agent" | "admin" = "user"
// ) {
//   // create user directly (faster than hitting /register), then login via API to exercise auth
//   const password_hash = await bcrypt.hash(password, 10);
//   await User.create({ name: "T", email, password_hash, role });

//   const res = await request(app)
//     .post("/api/v1/auth/login")
//     .send({ email, password })
//     .expect(200);

//   const accessToken = res.body.accessToken as string;
//   const cookies = res.headers["set-cookie"] || [];
//   return { accessToken, cookies };
// }

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongo: MongoMemoryServer | null = null;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
});

