import test from "node:test";
import assert from "node:assert/strict";
import app from "../index.js";

test("GET /health returns 200 and status ok", async () => {
    const response = await app.request("/health");
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: "ok" });
});