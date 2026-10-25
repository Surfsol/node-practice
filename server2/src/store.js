import { type } from "node:os";

function delay() {
  return new Promise((resolve) => {
    setTimeout(resolve, 30);
  });
}

function seedTasks() {
  return [
    { id: 1, title: "Write spec", status: "open", assignee: "ana" },
    { id: 2, title: "Review PR", status: "done", assignee: null },
  ];
}

let tasks = seedTasks();
let nextId = 3;

export function reset() {
  tasks = seedTasks();
  nextId = 3;
}

export async function listTasks() {
  await delay();
  return tasks;
}

export async function getTask(id) {
  await delay();
  console.log('in getTask 444',{id}, typeof id)
  const found = tasks.find((task) => task.id === id);
  console.log({found})
  return found ? { ...found } : null;
}

export async function createTask(input) {
  const id = nextId;
  nextId += 1;
  await delay();
  const task = {
    id,
    title: input.title,
    status: input.status || "open",
    assignee: input.assignee === undefined ? null : input.assignee,
  };
  tasks.push(task);
  return { ...task };
}

export async function updateTask(id, patch) {
  await delay();
  console.log({tasks})
  const index = tasks.findIndex((task) => task.id === id);
  console.log({index})
  if (index === -1) return null;
  tasks[index] = { ...tasks[index], ...patch };
  console.log('222222222222',{tasks})
  return { ...tasks[index] };
}

export async function deleteTask(id) {
  await delay();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  tasks.splice(id, 1);
  return true;
}
