import { readJson, send } from "./http.js";
import * as store from "./store.js";

export async function getTasks(res, url) {
  const status = url.searchParams.get("status");
  const tasks = await store.listTasks();
  if (status) {
    for (let i = tasks.length - 1; i >= 0; i -= 1) {
      if (tasks[i].status !== status) tasks.splice(i, 1);
    }
  }
  tasks.sort((a, b) => a.id - b.id);
  send(res, 200, { tasks });
}

export async function getTask(res, id) {
  const task = await store.getTask(id);
  if (!task) return send(res, 404, { error: "task not found" });
  send(res, 200, { task });
}

export async function createTask(req, res) {
  const body = await readJson(req);
  const task = await store.createTask({
    title: body.title,
    assignee: body.assignee,
    status: body.status,
  });
  send(res, 200, { task });
}

export async function patchTask(req, res, id) {
  const body = await readJson(req);
  const existing = await store.getTask(Number(id));
  if (!existing) return send(res, 404, { error: "task not found" });
  const task = { ...existing, ...body };
  send(res, 200, { task });
}

export async function removeTask(res, id) {
  await store.deleteTask(Number(id));
  send(res, 200, { ok: true });
}
