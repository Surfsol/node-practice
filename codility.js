/**
 * Codility-style Node.js task: run async jobs with a concurrency limit.
 *
 * Implement runLimited. Do not change the tests at the bottom.
 *
 * You are given:
 *   tasks — an array of functions. Each function takes no arguments and
 *           returns a Promise. Calling the function starts the job.
 *   limit — a positive integer. At most this many jobs may be in flight
 *           at the same time.
 *
 * Return a Promise of an array with one entry per task, in the same order
 * as tasks (not completion order):
 *   { ok: true, value }   when the job fulfills
 *   { ok: false, error }  when the job rejects
 *                         error is the rejection reason, unchanged
 *
 * Rules:
 * - A rejection must not cancel the other jobs and must not reject the
 *   promise returned by runLimited.
 * - Do not call a task until a slot is free. Creating the promise starts
 *   the job, so mapping every task up front breaks the limit.
 * - limit is at least 1. It may be larger than tasks.length.
 * - tasks may be empty. Return [].
 * - Preserve input order even when a later job finishes first.
 *
 * Example:
 *   const tasks = [
 *     () => delay(30, "a"),
 *     () => delay(10, "b"),
 *     () => Promise.reject(new Error("nope")),
 *   ];
 *   await runLimited(tasks, 2);
 *   // [
 *   //   { ok: true, value: "a" },
 *   //   { ok: true, value: "b" },
 *   //   { ok: false, error: Error("nope") },
 *   // ]
 *   // "b" may finish before "a". The array is still in input order.
 *   // Never more than 2 of these jobs run at once.
 */

import assert from "node:assert/strict";

function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

export async function runLimited(tasks, limit) {
  if (tasks.length === 0) return tasks;
  let count = 0;
  const resultsArr = new Array(tasks.length);
  //throw new Error("implement runLimited");
  const worker = async () => {
    while (count <= tasks.length - 1) {
      let idx = count;
      count = count + 1;
      let current = tasks[idx];

      try {
        let result = await current();
        resultsArr[idx] = { ok: true, value: result };
      } catch (err) {
        resultsArr[idx] = { ok: false, error: err };
      }
    }
  };
  const pool = Math.min(tasks.length, limit);
  const workArray = new Array(pool).fill(null).map(() => worker());
  await Promise.all(workArray);
  return resultsArr;
}

/**
 * Codility-style Node.js task: retry a failing job a limited number of times.
 *
 * Implement retry. Do not change the checks at the bottom.
 *
 * You are given:
 *   task     — a function. It takes no arguments and returns a Promise.
 *              Calling it starts one attempt.
 *   attempts — a positive integer. Call task at most this many times.
 *   delayMs  — milliseconds to wait after a rejection, before the next attempt.
 *
 * Return a Promise that always fulfills:
 *   { ok: true, value }   when an attempt fulfills
 *                         value is that result, even when it is 0
 *   { ok: false, error }  when every attempt rejects
 *                         error is the last rejection, unchanged
 *
 * Rules:
 * - A success is not retried. That includes a fulfilled value of 0.
 * - After a rejection, if attempts remain, wait delayMs before calling task
 *   again. Do not start the next attempt before that wait finishes.
 * - attempts === 1 means one call and no wait.
 * - retry itself must not reject.
 *
 * Example:
 *   // fails once, then fulfills with 0
 *   await retry(task, 3, 20);
 *   // { ok: true, value: 0 }   task was called twice
 *
 *   // both attempts reject, and the second reason is the Error "down"
 *   await retry(task, 2, 20);
 *   // { ok: false, error }     error is that second rejection
 *   //                          task was called twice
 */

export async function retry(task, attempts, delayMs) {
  let count = attempts;

  const retryFun = async () => {
    console.log('in retryFun')
    try {
      let results2 = await task();
      console.log({results2})
      return { ok: true, value: results2 };
    } catch (error) {
      count = count - 1;
      console.log('retry count', {count})
      if (count > 0) {
        return await delay(task);
      } else {
        console.log('in return error retryFun')
        return { ok: false, error };
      }
    }
  };

  const delay = (task) => {
    console.log("in delay", count, delayMs);
    return new Promise((resolve) => {
      setTimeout(()=>resolve(retryFun()), delayMs);
    });
  };

  try {
    let results = await task();
    return { ok: true, value: results };
  } catch (error) {
    count = count - 1;
    if (count > 0) {
      return await delay(task);
    } else {
      return { ok: false, error };
    }
  }
}

/**
 * Codility-style Node.js task: stop waiting for a job after a deadline.
 *
 * Implement withTimeout. Do not change the checks at the bottom.
 *
 * You are given:
 *   task — a function. It takes no arguments and returns a Promise.
 *          Calling it starts the job.
 *   ms   — a positive number. This is how long you wait, in milliseconds.
 *
 * Return a Promise that always fulfills:
 *   { ok: true, value }          when the job fulfills before ms
 *                                value is that result, even when it is 0
 *   { ok: false, error }         when the job rejects before ms
 *                                error is that rejection, unchanged
 *   { ok: false, error: "timeout" }
 *                                when the job is still pending at ms
 *                                error is the string "timeout"
 *
 * Rules:
 * - Call task once. A timeout does not start a second call.
 * - A timeout stops waiting. It does not cancel the original job.
 * - A rejection is not a timeout. Keep that rejection reason.
 * - withTimeout itself must not reject.
 *
 * Example:
 *   await withTimeout(() => delay(20, 0), 50);
 *   // { ok: true, value: 0 }
 *
 *   await withTimeout(() => delay(100, "late"), 30);
 *   // { ok: false, error: "timeout" }
 */

export async function withTimeout(task, ms) {
  //throw new Error("implement withTimeout");
  try{
    const result = await Promise.race([task(), new Promise((resolve)=>setTimeout(()=> resolve("timeout"), ms))])
    if (result === "timeout"){
        return { ok: false, error: result }
    } else {
        return { ok: true, value: result }
    }
  } catch(error){
    return { ok: false, error }   
  }
}

// --- checks (node codility.js) ---

async function check() {
  const empty = await runLimited([], 2);
  console.assert(Array.isArray(empty) && empty.length === 0, "empty tasks");

  let inFlight = 0;
  let maxInFlight = 0;
  const started = [];

  const tasks = [0, 1, 2, 3, 4].map((n) => async () => {
    started.push(n);
    inFlight += 1;
    maxInFlight = Math.max(maxInFlight, inFlight);
    await delay(40, null);
    inFlight -= 1;
    if (n === 2) throw new Error("fail-2");
    return n * 10;
  });

  const results = await runLimited(tasks, 2);

  console.assert(maxInFlight <= 2, `concurrency, saw ${maxInFlight}`);
  console.assert(results[0].ok === true && results[0].value === 0, "index 0");
  console.assert(results[1].ok === true && results[1].value === 10, "index 1");
  console.assert(
    results[2].ok === false && results[2].error?.message === "fail-2",
    "index 2 rejects but is captured",
  );
  console.assert(
    results[3].ok === true && results[3].value === 30,
    "index 3 still runs",
  );
  console.assert(results[4].ok === true && results[4].value === 40, "index 4");
  console.assert(started.length === 5, "every task started");

  const sequential = [];
  const oneAtATime = [1, 2, 3].map((n) => async () => {
    sequential.push(`start-${n}`);
    await delay(15, null);
    sequential.push(`end-${n}`);
    return n;
  });
  const ordered = await runLimited(oneAtATime, 1);
  console.assert(
    ordered.map((r) => r.value).join() === "1,2,3",
    "limit 1 values",
  );
  console.assert(
    sequential.join() === "start-1,end-1,start-2,end-2,start-3,end-3",
    "limit 1 never overlaps",
  );

  await checkRetry();
  await checkTimeout();

  console.log("all checks passed");
}

async function checkRetry() {
  let calls = 0;
  const once = await retry(
    () => {
      calls += 1;
      return Promise.resolve(0);
    },
    4,
    50,
  );
  assert.deepEqual(once, { ok: true, value: 0 });
  assert.equal(calls, 1, "a fulfilled 0 is not retried");

  const times = [];
  let n = 0;
  const recovered = await retry(
    () => {
      times.push(Date.now());
      n += 1;
      if (n < 2) return Promise.reject(new Error("first"));
      return Promise.resolve(0);
    },
    3,
    40,
  );
  assert.deepEqual(recovered, { ok: true, value: 0 });
  assert.equal(n, 2, "stop after the first success");
  assert.ok(times[1] - times[0] >= 30, "the next attempt waits for delayMs");

  const second = new Error("down");
  let i = 0;
  const failed = await retry(
    () => {
      i += 1;
      return Promise.reject(i === 1 ? new Error("temp") : second);
    },
    2,
    20,
  );
  assert.equal(failed.ok, false);
  assert.equal(failed.error, second, "keep the last rejection");
  assert.equal(i, 2);

  const only = new Error("once");
  let singleCalls = 0;
  const started = Date.now();
  const single = await retry(
    () => {
      singleCalls += 1;
      return Promise.reject(only);
    },
    1,
    500,
  );
  assert.deepEqual(single, { ok: false, error: only });
  assert.equal(singleCalls, 1, "attempts 1 calls task once");
  assert.ok(Date.now() - started < 200, "attempts 1 does not wait");
}

async function checkTimeout() {
  let calls = 0;
  const zero = await withTimeout(() => {
    calls += 1;
    return Promise.resolve(0);
  }, 50);
  assert.deepEqual(zero, { ok: true, value: 0 });
  assert.equal(calls, 1, "a fast success calls task once");

  const reason = new Error("nope");
  const rejected = await withTimeout(() => Promise.reject(reason), 100);
  assert.deepEqual(rejected, { ok: false, error: reason });

  let finished = false;
  let slowCalls = 0;
  const timedOut = await withTimeout(() => {
    slowCalls += 1;
    return delay(80, "late").then((value) => {
      finished = true;
      return value;
    });
  }, 30);
  assert.deepEqual(timedOut, { ok: false, error: "timeout" });
  assert.equal(slowCalls, 1, "a timeout does not start a second call");
  assert.equal(finished, false, "give up waiting before the job finishes");
  await delay(70, null);
  assert.equal(finished, true, "the original job is still running");
}

const isMain =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));
if (isMain) {
  check().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
