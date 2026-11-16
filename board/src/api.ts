export type TaskStatus = "open" | "done";

export type Task = {
  id: number;
  title: string;
  status: TaskStatus;
  assignee: string | null;
};

export type TaskPatch = {
  title?: string;
  status?: TaskStatus;
  assignee?: string | null;
};

export type TaskDraft = {
  title: string;
  assignee?: string | null;
};

export class ApiError extends Error {
  readonly status: number;
  readonly error: string;

  constructor(status: number, error: string) {
    super(error);
    this.name = "ApiError";
    this.status = status;
    this.error = error;
  }
}

export function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

async function request(
  path: string,
  init?: RequestInit,
): Promise<{ status: number; text: string }> {
  try {
    const res = await fetch(`/api${path}`, init);
    const text = await res.text();
    return { status: res.status, text };
  } catch (err) {
    if (isAbortError(err)) throw err;
    throw new ApiError(0, "network error");
  }
}

function readJson(status: number, text: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError(status, "invalid json");
  }
}

function errorMessage(status: number, body: unknown): string {
  if (
    body &&
    typeof body === "object" &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }
  if (status === 0 || status === 502 || status === 503 || status === 504) {
    return "network error";
  }
  return "request failed";
}

function fail(status: number, body: unknown): never {
  throw new ApiError(status, errorMessage(status, body));
}

export async function checkHealth(
  signal?: AbortSignal,
): Promise<{ ok: boolean }> {
  const { status, text } = await request("/health", { signal });
  const body = readJson(status, text);
  if (status !== 200) fail(status, body);
  return body as { ok: boolean };
}

export async function listTasks(
  status?: TaskStatus,
  signal?: AbortSignal,
): Promise<Task[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const { status: code, text } = await request(`/tasks${query}`, { signal });
  const body = readJson(code, text);
  if (code !== 200) fail(code, body);
  if (
    !body ||
    typeof body !== "object" ||
    !("tasks" in body) ||
    !Array.isArray(body.tasks)
  ) {
    throw new ApiError(code, "request failed");
  }
  return body.tasks as Task[];
}

export async function getTask(
  id: string,
  signal?: AbortSignal,
): Promise<Task> {
  const { status, text } = await request(
    `/tasks/${encodeURIComponent(id)}`,
    { signal },
  );
  const body = readJson(status, text);
  if (status !== 200) fail(status, body);
  if (
    !body ||
    typeof body !== "object" ||
    !("task" in body) ||
    !body.task
  ) {
    throw new ApiError(status, "request failed");
  }
  return body.task as Task;
}

export async function createTask(
  draft: TaskDraft,
  signal?: AbortSignal,
): Promise<Task> {
  const { status, text } = await request("/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(draft),
    signal,
  });
  const body = readJson(status, text);
  if (status !== 201) fail(status, body);
  if (
    !body ||
    typeof body !== "object" ||
    !("task" in body) ||
    !body.task
  ) {
    throw new ApiError(status, "request failed");
  }
  return body.task as Task;
}

export async function updateTask(
  id: number,
  patch: TaskPatch,
  signal?: AbortSignal,
): Promise<Task> {
  const { status, text } = await request(`/tasks/${id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(patch),
    signal,
  });
  const body = readJson(status, text);
  if (status !== 200) fail(status, body);
  if (
    !body ||
    typeof body !== "object" ||
    !("task" in body) ||
    !body.task
  ) {
    throw new ApiError(status, "request failed");
  }
  return body.task as Task;
}

export async function deleteTask(
  id: number,
  signal?: AbortSignal,
): Promise<void> {
  const { status, text } = await request(`/tasks/${id}`, {
    method: "DELETE",
    signal,
  });
  if (status === 204) return;
  fail(status, readJson(status, text));
}
