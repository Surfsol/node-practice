import { useEffect, useRef, useState } from "react";
import { ApiError, checkHealth, isAbortError } from "../api.ts";

export function HealthCheck() {
  const [result, setResult] = useState<string | null>(null);
  const [down, setDown] = useState(false);
  const [checking, setChecking] = useState(false);
  const mounted = useRef(true);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, []);

  async function onCheck() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setChecking(true);
    try {
      const body = await checkHealth(controller.signal);
      if (!mounted.current) return;
      setDown(false);
      setResult(JSON.stringify(body, null, 2));
    } catch (err) {
      if (!mounted.current || isAbortError(err)) return;
      setDown(true);
      setResult(
        err instanceof ApiError && err.error !== "network error"
          ? err.error
          : "The server is down.",
      );
    } finally {
      if (mounted.current && !controller.signal.aborted) setChecking(false);
    }
  }

  return (
    <div className="health">
      <button type="button" className="secondary" onClick={onCheck} disabled={checking}>
        {checking ? "Checking…" : "Check health"}
      </button>
      {result ? (
        down ? (
          <p role="status">{result}</p>
        ) : (
          <pre role="status">{result}</pre>
        )
      ) : (
        <p className="hint">Checks GET /health</p>
      )}
    </div>
  );
}
