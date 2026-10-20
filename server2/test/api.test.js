import { once } from "node:events";
import test, { after, before, beforeEach, describe } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../src/server.js";
import { reset } from "../src/store.js";

const seed = [
  { id: 1, title: "Write spec", status: "open", assignee: "ana" },
  { id: 2, title: "Review PR", status: "done", assignee: null },
];

let server;
let base;

function api(method, path, body, { raw = false } = {}) {
  return fetch(base + path, {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(2000),
  }).then(async (res) => {
    const text = await res.text();
    let json = undefined;
    if (text) json = JSON.parse(text);
    return { status: res.status, json, text, headers: res.headers };
  });
}

describe("task board", { concurrency: 1 }, () => {
  before(async () => {
    server = createServer();
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    server.closeAllConnections();
    server.close();
    await once(server, "close");
  });

  beforeEach(() => {
    reset();
  });

  test("GET /health reports ok", async () => {
    const res = await api("GET", "/health");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /application\/json/);
    assert.deepEqual(res.json, { ok: true });
  });

  test("POST /health is not allowed", async () => {
    const res = await api("POST", "/health", {});
    assert.equal(res.status, 405);
    assert.deepEqual(res.json, { error: "method not allowed" });
  });

  test("unknown paths are not found", async () => {
    const res = await api("GET", "/no-such");
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: "not found" });
    const nested = await api("GET", "/tasks/1/notes");
    assert.equal(nested.status, 404);
    assert.deepEqual(nested.json, { error: "not found" });
  });

  test("DELETE /tasks and PUT /tasks/1 are not allowed", async () => {
    const removeAll = await api("DELETE", "/tasks");
    assert.equal(removeAll.status, 405);
    assert.deepEqual(removeAll.json, { error: "method not allowed" });
    const put = await api("PUT", "/tasks/1", { title: "Nope" });
    assert.equal(put.status, 405);
    assert.deepEqual(put.json, { error: "method not allowed" });
    const postOne = await api("POST", "/tasks/1", { title: "Nope" });
    assert.equal(postOne.status, 405);
    assert.deepEqual(postOne.json, { error: "method not allowed" });
  });

  test("GET /tasks returns the starting tasks in id order", async () => {
    const res = await api("GET", "/tasks");
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { tasks: seed });
  });

  test("GET /tasks?status=open does not drop the other tasks", async () => {
    const filtered = await api("GET", "/tasks?status=open");
    assert.equal(filtered.status, 200);
    assert.deepEqual(filtered.json, { tasks: [seed[0]] });
    const all = await api("GET", "/tasks");
    console.log({seed}, all.json)
    assert.deepEqual(all.json, { tasks: seed });
  });

  test("GET /tasks?status=done does not drop the other tasks", async () => {
    const filtered = await api("GET", "/tasks?status=done");
    assert.equal(filtered.status, 200);
    assert.deepEqual(filtered.json, { tasks: [seed[1]] });
    const all = await api("GET", "/tasks");
    assert.deepEqual(all.json, { tasks: seed });
  });

  test("GET /tasks rejects an unknown status and keeps every task", async () => {
    const res = await api("GET", "/tasks?status=closed");
    assert.equal(res.status, 400);
    assert.deepEqual(res.json, { error: "invalid status" });
    const all = await api("GET", "/tasks");
    assert.deepEqual(all.json, { tasks: seed });
  });

  test("GET /tasks rejects Open and an empty status", async () => {
    const upper = await api("GET", "/tasks?status=Open");
    assert.equal(upper.status, 400);
    assert.deepEqual(upper.json, { error: "invalid status" });
    const empty = await api("GET", "/tasks?status=");
    assert.equal(empty.status, 400);
    assert.deepEqual(empty.json, { error: "invalid status" });
  });

  test("GET /tasks/1 and GET /tasks/2 return those tasks", async () => {
    const first = await api("GET", "/tasks/1");
    assert.equal(first.status, 200);
    assert.deepEqual(first.json, { task: seed[0] });
    const second = await api("GET", "/tasks/2");
    assert.equal(second.status, 200);
    assert.deepEqual(second.json, { task: seed[1] });
  });

  test("GET /tasks/9 is a missing task", async () => {
    const res = await api("GET", "/tasks/9");
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: "task not found" });
  });

  test("GET /tasks rejects ids that are not canonical positive integers", async () => {
    for (const id of ["abc", "0", "01", "1a", "-3"]) {
      const res = await api("GET", `/tasks/${id}`);
      assert.equal(res.status, 400, id);
      assert.deepEqual(res.json, { error: "invalid id" });
    }
  });

  test("POST /tasks creates an open task and returns 201", async () => {
    const res = await api("POST", "/tasks", { title: "Ship it", assignee: "bea" });
    assert.equal(res.status, 201);
    assert.equal(res.headers.get("location"), "/tasks/3");
    assert.deepEqual(res.json, {
      task: { id: 3, title: "Ship it", status: "open", assignee: "bea" },
    });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json.tasks[2], res.json.task);
  });

  test("POST /tasks trims title and assignee", async () => {
    const res = await api("POST", "/tasks", {
      title: "  Ship it  ",
      assignee: "  bea  ",
    });
    assert.equal(res.status, 201);
    assert.deepEqual(res.json.task, {
      id: 3,
      title: "Ship it",
      status: "open",
      assignee: "bea",
    });
  });

  test("POST /tasks stores a blank assignee as null and ignores status", async () => {
    const res = await api("POST", "/tasks", {
      title: "Solo",
      assignee: "   ",
      status: "done",
      priority: 1,
    });
    assert.equal(res.status, 201);
    assert.deepEqual(res.json.task, {
      id: 3,
      title: "Solo",
      status: "open",
      assignee: null,
    });
  });

  test("POST /tasks with an empty title does not create a task or use an id", async () => {
    const bad = await api("POST", "/tasks", { title: "   " });
    assert.equal(bad.status, 400);
    assert.deepEqual(bad.json, { error: "invalid title" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
    const ok = await api("POST", "/tasks", { title: "Next" });
    assert.equal(ok.status, 201);
    assert.equal(ok.json.task.id, 3);
  });

  test("POST /tasks rejects a missing title, a long title, and a non-string title", async () => {
    const missing = await api("POST", "/tasks", { assignee: "sam" });
    assert.equal(missing.status, 400);
    assert.deepEqual(missing.json, { error: "invalid title" });
    const long = await api("POST", "/tasks", { title: "a".repeat(81) });
    assert.equal(long.status, 400);
    assert.deepEqual(long.json, { error: "invalid title" });
    const number = await api("POST", "/tasks", { title: 5 });
    assert.equal(number.status, 400);
    assert.deepEqual(number.json, { error: "invalid title" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("POST /tasks accepts a title of 80 characters", async () => {
    const title = "a".repeat(80);
    const res = await api("POST", "/tasks", { title });
    assert.equal(res.status, 201);
    assert.equal(res.json.task.title, title);
  });

  test("POST /tasks rejects a bad assignee after a valid title", async () => {
    const long = await api("POST", "/tasks", {
      title: "Ok",
      assignee: "a".repeat(41),
    });
    assert.equal(long.status, 400);
    assert.deepEqual(long.json, { error: "invalid assignee" });
    const number = await api("POST", "/tasks", { title: "Ok", assignee: 4 });
    assert.equal(number.status, 400);
    assert.deepEqual(number.json, { error: "invalid assignee" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("POST /tasks rejects JSON that is not a plain object", async () => {
    const nil = await api("POST", "/tasks", null);
    assert.equal(nil.status, 400);
    assert.deepEqual(nil.json, { error: "invalid body" });
    const list = await api("POST", "/tasks", []);
    assert.equal(list.status, 400);
    assert.deepEqual(list.json, { error: "invalid body" });
    const text = await api("POST", "/tasks", "hi");
    assert.equal(text.status, 400);
    assert.deepEqual(text.json, { error: "invalid body" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("POST /tasks rejects invalid JSON and still serves the list", async () => {
    const res = await api("POST", "/tasks", "{", { raw: true });
    assert.equal(res.status, 400);
    assert.deepEqual(res.json, { error: "invalid json" });
    const listed = await api("GET", "/tasks");
    assert.equal(listed.status, 200);
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("two overlapping creates get different ids and both are stored", async () => {
    const [first, second] = await Promise.all([
      api("POST", "/tasks", { title: "Alpha" }),
      api("POST", "/tasks", { title: "Beta" }),
    ]);
    assert.equal(first.status, 201);
    assert.equal(second.status, 201);
    assert.notEqual(first.json.task.id, second.json.task.id);
    const listed = await api("GET", "/tasks");
    const created = listed.json.tasks.filter((task) => task.id > 2);
    assert.equal(created.length, 2);
    assert.deepEqual(
      created.map((task) => task.title).sort(),
      ["Alpha", "Beta"],
    );
    assert.equal(new Set(listed.json.tasks.map((task) => task.id)).size, 4);
  });

  test("PATCH /tasks/1 saves a new title", async () => {
    const res = await api("PATCH", "/tasks/1", { title: "Updated" });
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, {
      task: { id: 1, title: "Updated", status: "open", assignee: "ana" },
    });
    const listed = await api("GET", "/tasks");
    assert.equal(listed.json.tasks[0].title, "Updated");
    assert.equal(listed.json.tasks[1].title, "Review PR");
  });

  test("PATCH /tasks/2 can mark a task open and a later read shows it", async () => {
    const res = await api("PATCH", "/tasks/2", { status: "open" });
    assert.equal(res.status, 200);
    assert.equal(res.json.task.status, "open");
    assert.equal(res.json.task.title, "Review PR");
    const listed = await api("GET", "/tasks");
    assert.equal(listed.json.tasks[1].status, "open");
  });

  test("PATCH clears assignee with null and trims a new assignee", async () => {
    const cleared = await api("PATCH", "/tasks/1", { assignee: null });
    assert.equal(cleared.status, 200);
    assert.equal(cleared.json.task.assignee, null);
    const named = await api("PATCH", "/tasks/1", { assignee: "  sam  " });
    assert.equal(named.status, 200);
    assert.equal(named.json.task.assignee, "sam");
    const listed = await api("GET", "/tasks");
    assert.equal(listed.json.tasks[0].assignee, "sam");
  });

  test("PATCH with a blank assignee stores null", async () => {
    const res = await api("PATCH", "/tasks/1", { assignee: "   " });
    assert.equal(res.status, 200);
    assert.equal(res.json.task.assignee, null);
    const listed = await api("GET", "/tasks");
    assert.equal(listed.json.tasks[0].assignee, null);
  });

  test("PATCH ignores id and unknown fields", async () => {
    const res = await api("PATCH", "/tasks/1", {
      id: 9,
      title: "Updated",
      priority: "high",
    });
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.task, {
      id: 1,
      title: "Updated",
      status: "open",
      assignee: "ana",
    });
    const listed = await api("GET", "/tasks");
    assert.equal(listed.json.tasks[0].id, 1);
    assert.equal(listed.json.tasks[0].title, "Updated");
    assert.equal(listed.json.tasks[0].priority, undefined);
  });

  test("PATCH with nothing to update does not change the task", async () => {
    const empty = await api("PATCH", "/tasks/1", {});
    assert.equal(empty.status, 400);
    assert.deepEqual(empty.json, { error: "nothing to update" });
    const unknown = await api("PATCH", "/tasks/1", { priority: 1 });
    assert.equal(unknown.status, 400);
    assert.deepEqual(unknown.json, { error: "nothing to update" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("PATCH rejects bad fields and leaves the task as it was", async () => {
    const status = await api("PATCH", "/tasks/1", { status: "archived" });
    assert.equal(status.status, 400);
    assert.deepEqual(status.json, { error: "invalid status" });
    const title = await api("PATCH", "/tasks/1", {
      title: "   ",
      status: "done",
    });
    assert.equal(title.status, 400);
    assert.deepEqual(title.json, { error: "invalid title" });
    const assignee = await api("PATCH", "/tasks/1", { assignee: 4 });
    assert.equal(assignee.status, 400);
    assert.deepEqual(assignee.json, { error: "invalid assignee" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("PATCH of a missing task is 404 when the body is a JSON object", async () => {
    const res = await api("PATCH", "/tasks/99", {});
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: "task not found" });
  });

  test("PATCH checks the id, then JSON, then the body shape", async () => {
    const badId = await api("PATCH", "/tasks/nope", {});
    assert.equal(badId.status, 400);
    assert.deepEqual(badId.json, { error: "invalid id" });
    const badJson = await api("PATCH", "/tasks/99", "{", { raw: true });
    assert.equal(badJson.status, 400);
    assert.deepEqual(badJson.json, { error: "invalid json" });
    const badBody = await api("PATCH", "/tasks/99", []);
    assert.equal(badBody.status, 400);
    assert.deepEqual(badBody.json, { error: "invalid body" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("DELETE /tasks/1 removes that task and leaves the other", async () => {
    const res = await api("DELETE", "/tasks/1");
    assert.equal(res.status, 204);
    assert.equal(res.text, "");
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: [seed[1]] });
  });

  test("DELETE of a missing task is 404 and deletes nothing", async () => {
    const res = await api("DELETE", "/tasks/9");
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: "task not found" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });

  test("DELETE rejects a bad id and deletes nothing", async () => {
    const res = await api("DELETE", "/tasks/01");
    assert.equal(res.status, 400);
    assert.deepEqual(res.json, { error: "invalid id" });
    const listed = await api("GET", "/tasks");
    assert.deepEqual(listed.json, { tasks: seed });
  });
});
