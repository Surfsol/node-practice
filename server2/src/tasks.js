import { readJson, send } from "./http.js";
import * as store from "./store.js";

export async function getTasks(res, url) {
  const status = url.searchParams.get("status");
  console.log({status})
  const tasksDb = await store.listTasks();
  const tasks = [...tasksDb]

  if (status != null) {
    console.log('in status777')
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
  let numId = Number(id)
  if (numId <= 0 || id[0] === '0'){
    return send(res, 400, { error: "invalid id" });
  } 
  const task = await store.getTask(numId);
  if (!task) return send(res, 404, { error: "task not found" });
  send(res, 200, { task });
}

export async function createTask(req, res) {
  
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
  console.log({task})
  send(res, 201, { task });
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
