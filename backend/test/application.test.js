import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../app.js";
import Application from "../models/Application.js";

let mongoServer;

const validApplication = {
  company: "Google",
  role: "Java Developer",
  location: "Bengaluru",
  status: "Applied",
  date: "2026-12-11"
};

before(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
    dbName: "jobtrack_test"
  });
});

after(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Application.deleteMany({});
});

async function createTestApplication(overrides = {}) {
  const response = await request(app)
    .post("/api/applications")
    .send({ ...validApplication, ...overrides });

  assert.equal(response.status, 201);
  return response.body.data;
}

test("Health endpoint returns 200", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("GET all applications returns an empty list initially", async () => {
  const response = await request(app).get("/api/applications");

  assert.equal(response.status, 200);
  assert.equal(response.body.count, 0);
  assert.deepEqual(response.body.data, []);
});

test("POST creates a valid application", async () => {
  const response = await request(app)
    .post("/api/applications")
    .send(validApplication);

  assert.equal(response.status, 201);
  assert.equal(response.body.data.company, "Google");
  assert.equal(response.body.data.role, "Java Developer");
  assert.ok(response.body.data._id);
});

test("GET by ID retrieves an existing application", async () => {
  const saved = await createTestApplication();

  const response = await request(app)
    .get(`/api/applications/${saved._id}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.data._id, saved._id);
  assert.equal(response.body.data.company, "Google");
});

test("PUT updates an application's status", async () => {
  const saved = await createTestApplication();

  const response = await request(app)
    .put(`/api/applications/${saved._id}`)
    .send({ status: "Interview" });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.status, "Interview");
});

test("DELETE removes an application", async () => {
  const saved = await createTestApplication();

  const deleteResponse = await request(app)
    .delete(`/api/applications/${saved._id}`);

  assert.equal(deleteResponse.status, 200);

  const listResponse = await request(app).get("/api/applications");

  assert.equal(listResponse.body.count, 0);
});

test("Rejects an invalid calendar date", async () => {
  const response = await request(app)
    .post("/api/applications")
    .send({ ...validApplication, date: "2026-99-99" });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Rejects an invalid application status", async () => {
  const response = await request(app)
    .post("/api/applications")
    .send({ ...validApplication, status: "Pending" });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Rejects unknown fields", async () => {
  const response = await request(app)
    .post("/api/applications")
    .send({ ...validApplication, owner: "someone" });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Rejects an invalid MongoDB ID", async () => {
  const response = await request(app)
    .get("/api/applications/not-an-object-id");

  assert.equal(response.status, 400);
});

test("Unknown routes return 404", async () => {
  const response = await request(app).get("/api/unknown-route");

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

test("Rejects malformed JSON", async () => {
  const response = await request(app)
    .post("/api/applications")
    .set("Content-Type", "application/json")
    .send('{"company":');

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});
