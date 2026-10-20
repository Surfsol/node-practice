import { readJson, send } from "./http.js";
import * as store from "./store.js";

export async function getTasks(res, url) {
  const status = url.searchParams.get("status");
  console.log({status})
  const tasksDb = await store.listTasks();
  const tasks = [...tasksDb]

  console.log({ tasks });
  if (status) {
    if (status === "open" || status === "done") {
      for (let i = tasks.length - 1; i >= 0; i -= 1) {
        if (tasks[i].status !== status) tasks.splice(i, 1);
      }
    } else {
      return send(res, 400, { error: "invalid status" });
    }
  }
  tasks.sort((a, b) => a.id - b.id);
  //console.log('after sort', {tasks})
  send(res, 200, { tasks });
}

export async function getTask(res, id) {
  console.log('in getTask', {id})
  const task = await store.getTask(id);
  if (!task) return send(res, 404, { error: "task not found" });
  send(res, 200, { task });
}

export async function createTask(req, res) {
  
  const body = req.body
  console.log('in post task', body)
  try {
    const body = await readJson(req);
    console.log({body})
  } catch (err) {
    return send(res, 400, { error: "invalid json" });
  }
  const task = await store.createTask({
    title: body.title,
    assignee: body.assignee,
    status: body.status,
  });
  send(res, 200, { task });
}

export async function patchTask(req, res, id) {
  try {
    const body = await readJson(req);
  } catch (err) {
    return send(res, 400, { error: "invalid json" });
  }
  try {
    const existing = await store.getTask(Number(id));
    if (!existing) return send(res, 404, { error: "task not found" });
    const task = { ...existing, ...body };
    send(res, 200, { task });
  } catch (err) {
    return send(res, 500, { error: "invalid json" });
  }
}

export async function removeTask(res, id) {
  await store.deleteTask(Number(id));
  send(res, 200, { ok: true });
}
