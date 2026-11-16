function request(url: string, options: RequestInit) {
  return fetch(url, options);
}

export async function checkHealth(
  signal?: AbortSignal,
): Promise<{ ok: boolean }> {
  const { status, text } = await request("/health", { signal });
  const body = readJson(status, text);
  if (status !== 200) fail(status, body);
  return body as { ok: boolean };
}
async function resFail(res: any) {
  let result = await res.json();
  throw Object.assign(new Error(result.message.error), { status: res.status });
}

export async function listTasks(status = null) {
  try {
    let url = `/api/tasks`;
    if (status) url += `?status=${status}`;
    const res = await fetch(url);
    if (!res.ok) {
      return resFail(res);
    }
    const body = await res.json();
    return body.tasks;
  } catch (err) {
    const { status, error } = err as { status: number; error: string };
    throw Object.assign(new Error(error), { status: status });
  }
}

export async function createNewTask(data: any) {
  try {
    const res = await fetch("/api/tasks", {
      method: "post",
      headers: { "content-type": "application/Json" },
      body: data,
    });
    if (!res.ok) {
      return;
    }
    const body = await res.json();
    console.log({body})
    return body;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'network error';
    return message;
  }
}
