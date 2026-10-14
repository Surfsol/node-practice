# Task board API

Practice task: a small Node.js HTTP API is already written in `src/`. Its behavior does not match the contract below. Change the code in `src/` until `npm test` passes.

Do not change `test/api.test.js`. Keep these exports, because the tests use them:

- `createServer` from `src/server.js`
- `reset` from `src/store.js` (puts the in-memory data back to the starting state)

Data lives in memory for the life of the process. There is no database and no login.

## Run

From this folder:

```bash
npm test
```

To try it by hand:

```bash
npm start
```

The manual server listens on port **3002**, or on `PORT` if that variable is set. The tests start their own server on a free port.

Work from the contract and the failing tests. Fix one failing behavior, run the tests again, and repeat.

## Starting data

```json
[
  { "id": 1, "title": "Write spec", "status": "open", "assignee": "ana" },
  { "id": 2, "title": "Review PR", "status": "done", "assignee": null }
]
```

The next task created in a fresh process gets id `3`. Ids are numbers in JSON, unique, and handed out in order. A request that fails must not create a task and must not use up an id.

A task object has only these fields:

| Field | Type |
| --- | --- |
| `id` | number |
| `title` | string |
| `status` | `"open"` or `"done"` |
| `assignee` | string or `null` |

## Routes

Paths are exact. `/tasks/` and `/tasks/1/notes` are unknown routes.

| Method | Path | Role |
| --- | --- | --- |
| `GET` | `/health` | process is up |
| `GET` | `/tasks` | list tasks |
| `POST` | `/tasks` | create a task |
| `GET` | `/tasks/:id` | read one task |
| `PATCH` | `/tasks/:id` | update one task |
| `DELETE` | `/tasks/:id` | delete one task |

If the path is one of those and the method is not listed for it, respond **405**:

```json
{ "error": "method not allowed" }
```

Any other path, for any method, is **404**:

```json
{ "error": "not found" }
```

Every response that has a body is JSON (`Content-Type` includes `application/json`). **204** has an empty body.

If a handler throws for a reason this contract does not already name, respond **500**:

```json
{ "error": "internal error" }
```

The process keeps accepting later requests.

### Ids

`:id` must be a canonical integer of at least 1: digits only, no leading zero. `1` is valid. `0`, `01`, `1a`, `1.5`, and `-3` are not.

An invalid id is **400**:

```json
{ "error": "invalid id" }
```

Check the id before looking up a task. Do not report "task not found" for a badly formed id.

### `GET /health`

**200**

```json
{ "ok": true }
```

### `GET /tasks`

**200**

```json
{ "tasks": [ ] }
```

Tasks are ordered by `id`, lowest first.

`status` is an optional query parameter.

- omitted: return every task
- `open` or `done`: return only that status
- anything else, including `Open`, `closed`, or an empty value: **400** `{ "error": "invalid status" }`

A list or a filter must not change what is stored. After `GET /tasks?status=open`, a later `GET /tasks` still returns the full set.

### `GET /tasks/:id`

Found: **200** `{ "task": { ... } }`

Missing: **404** `{ "error": "task not found" }`

### `POST /tasks`

The request body is JSON. The body must be one JSON object, not an array, not `null`, and not a number or string.

| Problem | Status | Body |
| --- | --- | --- |
| Body is not JSON, or is empty | 400 | `{ "error": "invalid json" }` |
| JSON is not a plain object | 400 | `{ "error": "invalid body" }` |
| `title` missing or invalid | 400 | `{ "error": "invalid title" }` |
| `assignee` present and invalid | 400 | `{ "error": "invalid assignee" }` |

Check those in that order. Stop at the first problem.

`title` is required. It must be a string. Trim it. After trimming, length is 1 through 80. `"  Ship it  "` is stored as `"Ship it"`.

`assignee` is optional.

- key missing, JSON `null`, or a string that is empty after trimming: store `null`
- any other string: trim it, then length must be 1 through 40
- any other type, such as a number: invalid

Ignore `status` and any other field on create. A new task is always `"open"`. Sending `"status": "done"` still stores `"open"`.

Success is **201**, with a `Location` header of `/tasks/<id>` (the new id), and:

```json
{ "task": { "id": 3, "title": "Ship it", "status": "open", "assignee": null } }
```

Two creates that are in flight at the same time must get different ids, and both tasks must be stored. The ids do not have to be tied to which request started first, but each id is used once and both titles show up in a later list.

### `PATCH /tasks/:id`

Body rules for JSON and for "must be a plain object" are the same as create.

Apply checks in this order:

1. invalid id
2. invalid JSON
3. JSON that is not a plain object
4. no task with that id
5. field checks below
6. no recognized field to change

So `PATCH /tasks/99` with a broken body is **400**, not 404. `PATCH /tasks/99` with `{}` is **404** `{ "error": "task not found" }`. `PATCH /tasks/nope` is **400** `{ "error": "invalid id" }` and the body is not required to be valid JSON.

Recognized fields are `title`, `status`, and `assignee`. Other keys, including `id`, are ignored and do not count as a change.

- `title`, when present, uses the same rules as create. It cannot be cleared.
- `status`, when present, must be `"open"` or `"done"`.
- `assignee`, when present, uses the same value rules as create. On update, a missing key means "leave it", while `null` or a blank string clears it.

If a recognized field is present and invalid, respond **400** and do not change the task:

- `{ "error": "invalid title" }`
- `{ "error": "invalid status" }`
- `{ "error": "invalid assignee" }`

Check title, then status, then assignee.

If the object contains none of those three keys, respond **400**:

```json
{ "error": "nothing to update" }
```

Success is **200** `{ "task": { ... } }` with the saved task. The id does not change. A later read must show the same title, status, and assignee.

Sending the same status again is still a successful update.

### `DELETE /tasks/:id`

Deleted: **204** and an empty body. The task is gone. Other tasks stay.

No task with that id: **404** `{ "error": "task not found" }`

Invalid id: **400** `{ "error": "invalid id" }`

A failed delete does not remove a different task.
