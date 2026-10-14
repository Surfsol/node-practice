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
  const found = tasks.find((task) => task.id === id);
  return found ? { ...found } : null;
}

export async function createTask(input) {
  const id = nextId;
  await delay();
  nextId += 1;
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
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return null;
  tasks[index] = { ...tasks[index], ...patch };
  return { ...tasks[index] };
}

export async function deleteTask(id) {
  await delay();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  tasks.splice(id, 1);
  return true;
}
