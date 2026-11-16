import type { Task } from "../api.ts";

type TaskListProps = {
  tasks: Task[] | null;
  loading: boolean;
  error: string | null;
  selectedId: string | null;
  togglingId: number | null;
  toggleError: { id: number; message: string } | null;
  onSelect: (id: string) => void;
  onToggle: (task: Task) => void;
  onRetry: () => void;
};

function assigneeLabel(assignee: string | null): string {
  return assignee ?? "Unassigned";
}

export function TaskList({
  tasks,
  loading,
  error,
  selectedId,
  togglingId,
  toggleError,
  onSelect,
  onToggle,
  onRetry,
}: TaskListProps) {
  return (
    <section className="card stack" aria-live="polite">
      <h2>Tasks</h2>
      {loading && tasks === null ? <p>Loading tasks…</p> : null}
      {error ? (
        <div className="stack">
          <p className="error" role="alert">
            {error}
          </p>
          <button type="button" className="secondary" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : null}
      {loading && tasks !== null ? <p className="hint">Loading tasks…</p> : null}
      {tasks && tasks.length === 0 && !loading ? <p>No tasks.</p> : null}
      {tasks && tasks.length > 0 ? (
        <ul className="task-list">
          {tasks.map((task) => {
            const selected = selectedId === String(task.id);
            return (
              <li key={task.id} className={selected ? "task selected" : "task"}>
                <button
                  type="button"
                  className="task-select"
                  aria-pressed={selected}
                  onClick={() => onSelect(String(task.id))}
                >
                  <span className="task-id">#{task.id}</span>
                  <span className="task-title">{task.title}</span>
                  <span className={`badge ${task.status}`}>{task.status}</span>
                  <span className="task-assignee">{assigneeLabel(task.assignee)}</span>
                </button>
                <button
                  type="button"
                  className="secondary"
                  disabled={togglingId === task.id}
                  onClick={() => onToggle(task)}
                >
                  {task.status === "open" ? "Mark done" : "Mark open"}
                </button>
                {toggleError?.id === task.id ? (
                  <p className="error" role="alert">
                    {toggleError.message}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
