export function validateTitle(
  raw: string,
): { ok: true; title: string } | { ok: false; error: "invalid title" } {
  const title = raw.trim();
  if (title.length < 1 || title.length > 80) {
    return { ok: false, error: "invalid title" };
  }
  return { ok: true, title };
}

export function validateAssignee(
  raw: string,
): { ok: true; assignee: string | null } | { ok: false; error: "invalid assignee" } {
  const assignee = raw.trim();
  if (assignee.length > 40) {
    return { ok: false, error: "invalid assignee" };
  }
  return { ok: true, assignee: assignee.length === 0 ? null : assignee };
}
