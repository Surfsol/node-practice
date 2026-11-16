import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, createTask, isAbortError } from "../api.ts";
import type { Task } from "../api.ts";
import { validateAssignee, validateTitle } from "../validate.ts";

type CreateTaskFormProps = {
  onCreated: (task: Task) => void;
};

export function CreateTaskForm({ onCreated }: CreateTaskFormProps) {
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [titleError, setTitleError] = useState<string | null>(null);
  const [assigneeError, setAssigneeError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const mounted = useRef(true);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, []);

  function showError(message: string) {
    if (!mounted.current) return;
    if (message === "invalid title") {
      setTitleError(message);
      setAssigneeError(null);
      setFormError(null);
      return;
    }
    if (message === "invalid assignee") {
      setAssigneeError(message);
      setTitleError(null);
      setFormError(null);
      return;
    }
    setFormError(message);
    setTitleError(null);
    setAssigneeError(null);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;

    const titleResult = validateTitle(title);
    if (!titleResult.ok) {
      showError(titleResult.error);
      return;
    }
    const assigneeResult = validateAssignee(assignee);
    if (!assigneeResult.ok) {
      showError(assigneeResult.error);
      return;
    }

    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSaving(true);
    setTitleError(null);
    setAssigneeError(null);
    setFormError(null);

    const draft = assigneeResult.assignee
      ? { title: titleResult.title, assignee: assigneeResult.assignee }
      : { title: titleResult.title };

    try {
      const task = await createTask(draft, controller.signal);
      if (!mounted.current) return;
      setTitle("");
      setAssignee("");
      onCreated(task);
    } catch (err) {
      if (!mounted.current || isAbortError(err)) return;
      showError(err instanceof ApiError ? err.error : "network error");
    } finally {
      if (mounted.current && !controller.signal.aborted) setSaving(false);
    }
  }

  return (
    <form className="card stack" onSubmit={onSubmit}>
      <h2>New task</h2>
      <label className="field">
        <span>Title</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          name="title"
          autoComplete="off"
        />
        {titleError ? (
          <span className="error" role="alert">
            {titleError}
          </span>
        ) : null}
      </label>
      <label className="field">
        <span>Assignee</span>
        <input
          value={assignee}
          onChange={(event) => setAssignee(event.target.value)}
          name="assignee"
          autoComplete="off"
          placeholder="Optional"
        />
        {assigneeError ? (
          <span className="error" role="alert">
            {assigneeError}
          </span>
        ) : null}
      </label>
      {formError ? (
        <p className="error" role="alert">
          {formError}
        </p>
      ) : null}
      <button type="submit" className="primary" disabled={saving}>
        {saving ? "Creating…" : "Create task"}
      </button>
    </form>
  );
}
