import { useEffect, useState } from "react";
import {
  ApiError,
  getTask,
  isAbortError,
  listTasks,
  updateTask,
} from "./api.ts";
import type { Task, TaskStatus } from "./api.ts";
import { CreateTaskForm } from "./components/CreateTaskForm.tsx";
import { HealthCheck } from "./components/HealthCheck.tsx";
import { TaskDetail } from "./components/TaskDetail.tsx";
import { TaskList } from "./components/TaskList.tsx";
import "./App.css";

type Filter = "all" | TaskStatus;

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "done", label: "Done" },
];

function matchesFilter(task: Task, filter: Filter): boolean {
  return filter === "all" || task.status === filter;
}

export default function App() {
  const [filter, setFilter] = useState<Filter>("all");
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Task | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [toggleError, setToggleError] = useState<{
    id: number;
    message: string;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(null);

    const status = filter === "all" ? undefined : filter;
    listTasks(status, controller.signal)
      .then((next) => {
        if (!active) return;
        setTasks(next);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active || isAbortError(err)) return;
        const message = err instanceof ApiError ? err.error : "network error";
        setError(message);
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [filter, reloadKey]);

  useEffect(() => {
    if (selectedId === null) return;
    const controller = new AbortController();
    let active = true;
    setDetail(null);
    setDetailLoading(true);
    setDetailError(null);

    getTask(selectedId, controller.signal)
      .then((task) => {
        if (!active) return;
        setDetail(task);
        setDetailError(null);
        setDetailLoading(false);
      })
      .catch((err: unknown) => {
        if (!active || isAbortError(err)) return;
        setDetail(null);
        setDetailError(err instanceof ApiError ? err.error : "network error");
        setDetailLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedId]);

  function replaceTask(updated: Task) {
    setTasks(
      (current) =>
        current?.map((item) => (item.id === updated.id ? updated : item)) ??
        current,
    );
    setDetail((current) => (current?.id === updated.id ? updated : current));
  }

  async function onToggle(task: Task) {
    const status: TaskStatus = task.status === "open" ? "done" : "open";
    setTogglingId(task.id);
    setToggleError(null);
    try {
      const updated = await updateTask(task.id, { status });
      replaceTask(updated);
    } catch (err) {
      if (isAbortError(err)) return;
      setToggleError({
        id: task.id,
        message: err instanceof ApiError ? err.error : "network error",
      });
    } finally {
      setTogglingId(null);
    }
  }

  function onCreated(task: Task) {
    setTasks((current) => {
      if (!current) return matchesFilter(task, filter) ? [task] : [];
      if (current.some((item) => item.id === task.id)) return current;
      if (!matchesFilter(task, filter)) return current;
      return [...current, task];
    });
  }

  function onDeleted(id: number) {
    setTasks((current) => current?.filter((task) => task.id !== id) ?? current);
    if (selectedId === String(id)) {
      setSelectedId(null);
      setDetail(null);
      setDetailError(null);
    }
  }

  function onMissing(message: string) {
    setDetailError(message);
    setReloadKey((value) => value + 1);
  }

  const detailToggleError =
    detail && toggleError?.id === detail.id ? toggleError.message : null;

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>Task board</h1>
          <p>Tasks from the server on port 3002.</p>
        </div>
        <HealthCheck />
      </header>
      <div className="layout">
        <div className="stack">
          <div className="filters" role="group" aria-label="Filter by status">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <TaskList
            tasks={tasks}
            loading={loading}
            error={error}
            selectedId={selectedId}
            togglingId={togglingId}
            toggleError={toggleError}
            onSelect={setSelectedId}
            onToggle={onToggle}
            onRetry={() => setReloadKey((value) => value + 1)}
          />
          <CreateTaskForm onCreated={onCreated} />
        </div>
        <TaskDetail
          selectedId={selectedId}
          task={detail}
          loading={detailLoading}
          error={detailError}
          toggling={detail !== null && togglingId === detail.id}
          toggleError={detailToggleError}
          onLookup={setSelectedId}
          onUpdated={replaceTask}
          onDeleted={onDeleted}
          onMissing={onMissing}
          onToggle={onToggle}
        />
      </div>
    </main>
  );
}
