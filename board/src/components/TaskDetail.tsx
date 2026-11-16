import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, deleteTask, isAbortError } from "../api.ts";
import type { Task } from "../api.ts";
import { EditTaskForm } from "./EditTaskForm.tsx";

type TaskDetailProps = {
  selectedId: string | null;
  task: Task | null;
  loading: boolean;
  error: string | null;
  toggling: boolean;
  toggleError: string | null;
  onLookup: (id: string) => void;
  onUpdated: (task: Task) => void;
  onDeleted: (id: number) => void;
  onMissing: (message: string) => void;
  onToggle: (task: Task) => void;
};

export function TaskDetail({
  selectedId,
  task,
  loading,
  error,
  toggling,
  toggleError,
  onLookup,
  onUpdated,
  onDeleted,
  onMissing,
  onToggle,
}: TaskDetailProps) {
  const [lookup, setLookup] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [gone, setGone] = useState(false);
  const mounted = useRef(true);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, []);

  useEffect(() => {
    setConfirming(false);
    setDeleteError(null);
    setGone(false);
  }, [selectedId]);

  function onLookupSubmit(event: FormEvent) {
    event.preventDefault();
    const id = lookup.trim();
    if (!id) return;
    onLookup(id);
  }

  async function onConfirmDelete() {
    if (!task || deleting) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setDeleting(true);
    setDeleteError(null);
    setGone(false);
    try {
      await deleteTask(task.id, controller.signal);
      if (!mounted.current) return;
      onDeleted(task.id);
    } catch (err) {
      if (!mounted.current || isAbortError(err)) return;
      if (err instanceof ApiError && err.status === 404) {
        setDeleteError(err.error);
        setGone(true);
        onMissing(err.error);
        return;
      }
      setDeleteError(err instanceof ApiError ? err.error : "network error");
    } finally {
      if (mounted.current && !controller.signal.aborted) setDeleting(false);
    }
  }

  return (
    <section className="card stack">
      <h2>Task</h2>
      <form className="stack" onSubmit={onLookupSubmit}>
        <label className="field">
          <span>Look up id</span>
          <input
            value={lookup}
            onChange={(event) => setLookup(event.target.value)}
            name="lookup-id"
            autoComplete="off"
            placeholder="1"
          />
        </label>
        <button type="submit" className="secondary">
          Load task
        </button>
      </form>
      {loading ? <p>Loading task…</p> : null}
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      {task ? (
        <>
          <dl className="detail-meta">
            <dt>Id</dt>
            <dd>{task.id}</dd>
            <dt>Status</dt>
            <dd>{task.status}</dd>
            <dt>Assignee</dt>
            <dd>{task.assignee ?? "Unassigned"}</dd>
          </dl>
          <div className="actions">
            <button
              type="button"
              className="secondary"
              disabled={toggling}
              onClick={() => onToggle(task)}
            >
              {task.status === "open" ? "Mark done" : "Mark open"}
            </button>
          </div>
          {toggleError ? (
            <p className="error" role="alert">
              {toggleError}
            </p>
          ) : null}
          <EditTaskForm
            key={`${task.id}:${task.title}:${task.status}:${String(task.assignee)}`}
            task={task}
            onUpdated={onUpdated}
          />
          {confirming ? (
            <div className="stack">
              <p>Delete this task?</p>
              <div className="actions">
                <button
                  type="button"
                  className="danger"
                  disabled={deleting}
                  onClick={onConfirmDelete}
                >
                  {deleting ? "Deleting…" : "Confirm delete"}
                </button>
                <button
                  type="button"
                  className="secondary"
                  disabled={deleting}
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="danger" onClick={() => setConfirming(true)}>
              Delete
            </button>
          )}
          {deleteError ? (
            <p className="error" role="alert">
              {deleteError}
              {gone ? " This task is already gone." : ""}
            </p>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
