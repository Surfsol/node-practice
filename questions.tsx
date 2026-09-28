/**
 * Proxify Codility — practice questions.
 *
 * One task per concept in concepts.tsx, in the same order.
 * Read the concept, then the matching question. Say the return shape
 * and the cases in thinkAbout. Do not write a solution yet.
 */

import type { Concept } from "./concepts";

export type Question = {
  id: string;
  conceptId: string;
  phase: Concept["phase"];
  title: string;
  difficulty: "easy" | "medium";
  prompt: string;
  signature: string;
  sample: { input: string; output: string };
  thinkAbout: string[];
};

export const questions: Question[] = [
  {
    id: "q-what-the-judge-measures",
    conceptId: "what-the-judge-measures",
    phase: "Judge",
    title: "What else does the judge run?",
    difficulty: "easy",
    prompt: `A Codility statement shows a single sample. The function firstDuplicate takes an array of numbers and returns the value that appears more than once. The sample is the only case you can click Run on. Before you trust a solution, name the hidden cases you would run yourself, and say what fails if the function returns the number as a string.`,
    signature: `function firstDuplicate(nums: number[]): number | null`,
    sample: {
      input: `[1, 2, 2]`,
      output: `2`,
    },
    thinkAbout: [
      "An empty array.",
      "A single element, with no duplicate.",
      "Several duplicates. Which value is the one the statement asked for?",
      "The same values in a different order.",
      "Returning \"2\" instead of 2.",
    ],
  },
  {
    id: "q-group-and-sort",
    conceptId: "group-and-sort",
    phase: "Data",
    title: "Paid totals per customer",
    difficulty: "easy",
    prompt: `You receive orders. Each order has id, userId, amountCents, and status. status is "paid" or "refunded". Return one row per userId that has at least one paid order. The row is { userId, totalCents }, where totalCents is the sum of amountCents on that user's paid orders. Refunded orders do not count. Sort by totalCents descending. If two totals are equal, the smaller userId comes first. Do not change the orders array.`,
    signature: `function paidTotals(orders: Order[]): { userId: number; totalCents: number }[]`,
    sample: {
      input: `[
  { id: 1, userId: 2, amountCents: 1000, status: "paid" },
  { id: 2, userId: 2, amountCents: 500, status: "paid" },
  { id: 3, userId: 1, amountCents: 4000, status: "refunded" },
  { id: 4, userId: 3, amountCents: 1000, status: "paid" }
]`,
      output: `[
  { userId: 2, totalCents: 1500 },
  { userId: 3, totalCents: 1000 }
]`,
    },
    thinkAbout: [
      "No orders at all.",
      "Every order is refunded.",
      "Two users with the same paid total. Which userId is first?",
      "A user with one paid order of 0 cents. Do they appear?",
      "Whether the original orders array is still in its original order after the call.",
    ],
  },
  {
    id: "q-merge-by-id",
    conceptId: "merge-by-id",
    phase: "Data",
    title: "Attach a city to each user",
    difficulty: "easy",
    prompt: `You receive users and profiles. A user is { id, name }. A profile is { id, city }. Return one object per user, in the same order as users. Each result is { id, name, city }. If that id has a profile, city is the profile city. If it does not, city is null. An id that appears only in profiles is left out. If two profiles share an id, the later profile wins. Do not change either input array.`,
    signature: `function withCities(users: User[], profiles: Profile[]): { id: number; name: string; city: string | null }[]`,
    sample: {
      input: `users: [{ id: 1, name: "Ana" }, { id: 2, name: "Bo" }]
profiles: [{ id: 2, city: "Lisbon" }, { id: 3, city: "Porto" }]`,
      output: `[
  { id: 1, name: "Ana", city: null },
  { id: 2, name: "Bo", city: "Lisbon" }
]`,
    },
    thinkAbout: [
      "users is empty and profiles is not.",
      "profiles is empty.",
      "Two profiles for id 2, Lisbon then Braga. Which city does Bo get?",
      "A profile whose id matches no user.",
      "The same user id twice in users. Do you emit both rows?",
    ],
  },
  {
    id: "q-normalize",
    conceptId: "normalize",
    phase: "Data",
    title: "Distinct tags, first spelling wins",
    difficulty: "easy",
    prompt: `You receive tags, which are strings. Two tags are the same when trim and lowercase produce the same key. Return the distinct tags in the order their key was first seen. For each key, return the original string from the first time you saw it, not the trimmed or lowercased form. A tag that is only spaces is empty after trim and is skipped.`,
    signature: `function distinctTags(tags: string[]): string[]`,
    sample: {
      input: `[" Node.js ", "node.js", "NODE.JS", "Node", "   "]`,
      output: `[" Node.js ", "Node"]`,
    },
    thinkAbout: [
      "An empty array.",
      "Every tag is whitespace.",
      "The same key later in the list with a different original spelling. Which string is returned?",
      "A tag that differs only by accents, if you are not stripping accents. Are they the same key under this statement?",
    ],
  },
  {
    id: "q-count-with-map",
    conceptId: "count-with-map",
    phase: "Data",
    title: "Tally votes in first-seen order",
    difficulty: "easy",
    prompt: `You receive votes, an array of choice strings. Return one row per distinct choice, in the order that choice first appeared. Each row is { choice, count }. count is how many times that exact string appears. Do not sort by count. Comparison is exact: "A" and "a" are different choices.`,
    signature: `function tally(votes: string[]): { choice: string; count: number }[]`,
    sample: {
      input: `["a", "b", "a", "a", "b"]`,
      output: `[
  { choice: "a", count: 3 },
  { choice: "b", count: 2 }
]`,
    },
    thinkAbout: [
      "No votes.",
      "One vote.",
      "A choice that appears only at the end. Where does its row sit?",
      "\"A\" and \"a\" both present.",
    ],
  },
  {
    id: "q-dedupe-keep-order",
    conceptId: "dedupe-keep-order",
    phase: "Data",
    title: "First time each event id arrived",
    difficulty: "easy",
    prompt: `You receive event ids in arrival order. Numbers may repeat. Return a new array of the first occurrence of each id. Keep arrival order. Do not sort. The input array must be unchanged.`,
    signature: `function firstSeen(ids: number[]): number[]`,
    sample: {
      input: `[3, 1, 3, 2, 1]`,
      output: `[3, 1, 2]`,
    },
    thinkAbout: [
      "An empty list.",
      "All ids identical.",
      "Already unique ids. Is the result a copy or the same array?",
      "Negative ids and 0.",
    ],
  },
  {
    id: "q-lookup-one-pass",
    conceptId: "lookup-one-pass",
    phase: "Data",
    title: "Two indexes that sum to a target",
    difficulty: "easy",
    prompt: `You receive amounts, an array of numbers, and a target number. Return the indexes [i, j] of two different positions whose values add up to target. i must be less than j. If several pairs work, return the pair you find by walking left to right and pairing the current value with an earlier one. If no pair exists, return null. A value may not pair with itself, even when 2 * amounts[i] === target and that value appears only once.`,
    signature: `function pairIndexes(amounts: number[], target: number): [number, number] | null`,
    sample: {
      input: `amounts: [2, 7, 11, 15], target: 9`,
      output: `[0, 1]`,
    },
    thinkAbout: [
      "target is 4 and amounts is [2]. Can index 0 pair with itself?",
      "target is 4 and amounts is [2, 2]. Which indexes?",
      "No pair exists.",
      "An empty amounts array.",
      "More than one valid pair. Which one does the walk-left-to-right rule pick?",
    ],
  },
  {
    id: "q-comparator-tie-break",
    conceptId: "comparator-tie-break",
    phase: "Data",
    title: "Leaderboard order",
    difficulty: "easy",
    prompt: `You receive rows { id, score }. Return a new array sorted by score descending. When scores are equal, the smaller id comes first. Compare the numbers as numbers. sort() with no comparator is not acceptable. The input array stays in its original order.`,
    signature: `function leaderboard(rows: { id: number; score: number }[]): { id: number; score: number }[]`,
    sample: {
      input: `[
  { id: 4, score: 10 },
  { id: 1, score: 10 },
  { id: 2, score: 8 }
]`,
      output: `[
  { id: 1, score: 10 },
  { id: 4, score: 10 },
  { id: 2, score: 8 }
]`,
    },
    thinkAbout: [
      "Scores 10 and 2. Does a string sort put 10 first?",
      "Two rows with the same id and the same score.",
      "An empty list.",
      "Negative scores.",
      "The caller's array after the function returns.",
    ],
  },
  {
    id: "q-safe-json-parse",
    conceptId: "safe-json-parse",
    phase: "Parsing",
    title: "Parse a batch of JSON lines",
    difficulty: "medium",
    prompt: `You receive lines, an array of strings. Parse each line with JSON.parse. A line that parses to a plain object (not null, not an array, not a number or string) goes into parsed, in input order. Anything else goes into errors, in input order. Each error is { index, reason }. reason is "invalid JSON" when parse throws, and "not an object" when parse succeeds but the value is not a plain object. One bad line does not stop the rest.`,
    signature: `function parseLines(lines: string[]): { parsed: object[]; errors: { index: number; reason: string }[] }`,
    sample: {
      input: `['{"id":1}', "not-json", "null"]`,
      output: `{
  parsed: [{ id: 1 }],
  errors: [
    { index: 1, reason: "invalid JSON" },
    { index: 2, reason: "not an object" }
  ]
}`,
    },
    thinkAbout: [
      "A line that is \"[]\".",
      "A line that is \"0\" or \"\\\"hi\\\"\".",
      "A line that is \"{}\". Is an empty object accepted?",
      "An empty lines array.",
      "Valid JSON with extra spaces.",
    ],
  },
  {
    id: "q-validate-shape",
    conceptId: "validate-shape",
    phase: "Parsing",
    title: "Accept only a real amount",
    difficulty: "medium",
    prompt: `You receive a value that might be anything. It is valid only when it is a non-null object with an id that is a number and an amount that is a finite number greater than or equal to 0. amount: 0 is valid. Return { ok: true, value: { id, amount } } with just those two fields, or { ok: false, reason }. Use a distinct reason: "not a record", "id missing", "id not a number", "amount missing", "amount not a number", "amount negative". Check in that order and return the first failure. Do not throw.`,
    signature: `function validatePayment(value: unknown): { ok: true; value: { id: number; amount: number } } | { ok: false; reason: string }`,
    sample: {
      input: `{ id: 1, amount: 0, extra: true }`,
      output: `{ ok: true, value: { id: 1, amount: 0 } }`,
    },
    thinkAbout: [
      "null, and an array.",
      "{ id: 1 } with no amount.",
      "{ id: 1, amount: -5 }.",
      "{ id: 1, amount: \"10\" }.",
      "{ id: \"1\", amount: 10 }. Which reason wins if both id and amount are wrong?",
      "amount: NaN or Infinity.",
    ],
  },
  {
    id: "q-money-as-cents",
    conceptId: "money-as-cents",
    phase: "Parsing",
    title: "Sum dollar strings as cents",
    difficulty: "easy",
    prompt: `You receive prices, an array of dollar strings with two decimal places, such as "0.10" and "10.25". Return the sum as an integer number of cents. Do the addition in cents, not in binary floating point. A string that is not a dollars-and-cents amount is skipped, and those skips do not throw.`,
    signature: `function sumCents(prices: string[]): number`,
    sample: {
      input: `["0.10", "0.20"]`,
      output: `30`,
    },
    thinkAbout: [
      "\"0.10\" + \"0.20\" done with floating-point numbers, compared with === 0.3.",
      "An empty array. What is the sum?",
      "\"10.2\" without two decimal places, and \"foo\".",
      "\"0.00\" and a negative string such as \"-1.00\", if you allow it.",
    ],
  },
  {
    id: "q-dates",
    conceptId: "dates",
    phase: "Parsing",
    title: "Events on one UTC day",
    difficulty: "medium",
    prompt: `You receive events { id, at } and a day string "YYYY-MM-DD". at is an ISO instant. Return the ids of events whose UTC calendar day equals day, in input order. Judge the day in UTC, not in the machine's local zone. If at is not a parseable ISO instant, skip that event. A string such as "03/04/2024" is not a valid at.`,
    signature: `function eventsOnUtcDay(events: { id: number; at: string }[], day: string): number[]`,
    sample: {
      input: `events: [
  { id: 1, at: "2024-03-10T00:30:00Z" },
  { id: 2, at: "2024-03-10T23:30:00Z" },
  { id: 3, at: "2024-03-11T00:30:00Z" }
]
day: "2024-03-10"`,
      output: `[1, 2]`,
    },
    thinkAbout: [
      "2024-03-10T00:30:00Z read as local time in a zone behind UTC. Which calendar day is that locally, and which day does this function use?",
      "at: \"03/04/2024\".",
      "at: \"2024-03-10\" with no time and no Z.",
      "An empty events array.",
      "Two events on the day, out of chronological order. Does the result follow time or input order?",
    ],
  },
  {
    id: "q-filter-and-report-rejects",
    conceptId: "filter-and-report-rejects",
    phase: "Parsing",
    title: "Import rows and keep every reject",
    difficulty: "medium",
    prompt: `You receive rows that should look like { id, qty }. A row is accepted when id is a number and qty is a finite number greater than or equal to 0. Walk every row. Do not stop at the first bad one. Return { accepted, rejected }. accepted is the valid rows, in input order, copied as { id, qty }. rejected is { index, reason } in input order. reason is "id not a number", "qty missing", or "qty invalid". qty missing wins when the field is absent. qty invalid covers a non-number or a negative.`,
    signature: `function importQty(rows: unknown[]): { accepted: { id: number; qty: number }[]; rejected: { index: number; reason: string }[] }`,
    sample: {
      input: `[{ id: 1, qty: 2 }, { id: 2 }, { id: 3, qty: -1 }]`,
      output: `{
  accepted: [{ id: 1, qty: 2 }],
  rejected: [
    { index: 1, reason: "qty missing" },
    { index: 2, reason: "qty invalid" }
  ]
}`,
    },
    thinkAbout: [
      "qty: 0. Accepted or rejected?",
      "The first row is bad and a later row is good. Is the good row still accepted?",
      "A row that is null.",
      "An empty input.",
      "Returning only accepted. What information is gone?",
    ],
  },
  {
    id: "q-await-versus-promise-all",
    conceptId: "await-versus-promise-all",
    phase: "Async",
    title: "Load users that do not depend on each other",
    difficulty: "medium",
    prompt: `getUser(id) returns a promise of a user and takes about 100ms. The calls do not depend on each other. One rejection should fail the whole load. Implement loadUsers(ids) so the result array is in the same order as ids, even if a later id finishes first. In the prompt of your own notes, say why a loop of await is the wrong wait here, and about how long three ids should take.`,
    signature: `async function loadUsers(ids: number[]): Promise<User[]>`,
    sample: {
      input: `ids: [1, 2, 3]
getUser(3) finishes first, then 1, then 2`,
      output: `[user1, user2, user3]`,
    },
    thinkAbout: [
      "Three independent calls at 100ms each. What is the wait with await in a loop, and with Promise.all?",
      "getUser(2) rejects. Do you still return user1 and user3?",
      "ids is empty.",
      "The next call needs the previous user. Does Promise.all still fit?",
    ],
  },
  {
    id: "q-promise-all-settled",
    conceptId: "promise-all-settled",
    phase: "Async",
    title: "Keep the users that loaded",
    difficulty: "medium",
    prompt: `getUser(id) may reject. Load every id. A rejection must not throw away the successes. Return { users, failedIds }. users is the fulfilled users in input order, with failures removed. failedIds is the ids that rejected, also in input order. Promise.all is the wrong tool for this contract.`,
    signature: `async function loadUsersSoft(ids: number[]): Promise<{ users: User[]; failedIds: number[] }>`,
    sample: {
      input: `ids: [1, 2, 3], and getUser(2) rejects`,
      output: `{ users: [user1, user3], failedIds: [2] }`,
    },
    thinkAbout: [
      "What Promise.all does to user1 and user3 when id 2 rejects.",
      "The last id rejects. Is it still listed in failedIds?",
      "Every id rejects.",
      "Every id succeeds. What is failedIds?",
      "Two failures that finish out of order. Is failedIds still in input order?",
    ],
  },
  {
    id: "q-foreach-async",
    conceptId: "foreach-async",
    phase: "Async",
    title: "What does this saveAll actually do?",
    difficulty: "medium",
    prompt: `This function is already written. Do not repair it yet. Say what a caller receives, when the promise from saveAll settles, and why a rejection from save is not caught by the caller.

async function saveAll(ids) {
  ids.forEach(async (id) => {
    await save(id);
  });
}

save(id) returns a promise. One of the saves rejects.`,
    signature: `async function saveAll(ids: number[]): Promise<void>`,
    sample: {
      input: `ids: [1, 2], and save(2) rejects`,
      output: `saveAll's promise fulfills with undefined while save(2) is still running or already rejected on its own. The caller's await does not see that rejection.`,
    },
    thinkAbout: [
      "Where the await inside the forEach callback actually waits.",
      "What would change if the body used for...of and awaited save(id).",
      "What would change if it mapped to promises and awaited Promise.all.",
      "An empty ids array. Does the bug still matter?",
    ],
  },
  {
    id: "q-return-the-promise",
    conceptId: "return-the-promise",
    phase: "Async",
    title: "The caller has nothing to await",
    difficulty: "medium",
    prompt: `This helper is already written. Do not repair it yet. Say what load() returns, what the caller can await, and when the response body arrives relative to that return.

function load() {
  fetch("/user");
}

The caller writes: const user = await load();`,
    signature: `function load(): Promise<Response> | undefined`,
    sample: {
      input: `await load()`,
      output: `undefined. The fetch promise is not returned, so the caller cannot read the body or catch the rejection.`,
    },
    thinkAbout: [
      "What changes if load returns fetch(\"/user\").",
      "What changes if load is async and returns await fetch(\"/user\").",
      "A network failure. Who, if anyone, observes it in the original function?",
    ],
  },
  {
    id: "q-try-catch-and-await",
    conceptId: "try-catch-and-await",
    phase: "Async",
    title: "Why the catch never returns the fallback",
    difficulty: "medium",
    prompt: `This function is already written. fetch rejects when the network fails. Do not repair it yet. Say what status() returns on that failure, and what has to change for the catch to run.

async function status() {
  try {
    fetch("/health");
    return "up";
  } catch (e) {
    return "down";
  }
}`,
    signature: `async function status(): Promise<"up" | "down">`,
    sample: {
      input: `The network fails. fetch("/health") rejects.`,
      output: `"up". The try block does not await, so it does not throw, and the catch does not run. The rejection is left unhandled.`,
    },
    thinkAbout: [
      "The same function with await fetch(\"/health\") inside the try. What does a failure return?",
      "fetch succeeds. Does the original function still return \"up\" before the response arrives?",
      "An empty catch that returns undefined, on a function that can also succeed with undefined.",
    ],
  },
  {
    id: "q-async-loop-closure",
    conceptId: "async-loop-closure",
    phase: "Bugs",
    title: "Every callback sees the last i",
    difficulty: "medium",
    prompt: `This loop is already written. Do not repair it yet. send is called on a later turn, after the loop has finished. Say which numbers are sent, and why changing var to let changes the sends.

function notify() {
  for (var i = 0; i < 3; i++) {
    setTimeout(() => send(i), 0);
  }
}`,
    signature: `function notify(): void`,
    sample: {
      input: `notify()`,
      output: `send(3), send(3), send(3). There is one i, and the callbacks read it after the loop ends at 3.`,
    },
    thinkAbout: [
      "The same loop with let i. What is sent?",
      "A let i declared once above the loop and assigned inside it. Do the callbacks still share it?",
      "Passing i into a function, function schedule(n) { setTimeout(() => send(n), 0); }, called as schedule(i).",
    ],
  },
  {
    id: "q-do-not-mutate-input",
    conceptId: "do-not-mutate-input",
    phase: "Bugs",
    title: "Rank without reordering the caller",
    difficulty: "easy",
    prompt: `This function is already written. It returns rows from highest score to lowest. Do not repair it yet. Say what the caller's items array looks like after the call, and what a version that leaves items alone must do instead.

function rank(items) {
  return items.sort((a, b) => b.score - a.score);
}`,
    signature: `function rank(items: { score: number }[]): { score: number }[]`,
    sample: {
      input: `items: [{ score: 1 }, { score: 5 }]`,
      output: `The return value is [{ score: 5 }, { score: 1 }]. items is that same array, now in the new order. The caller has lost the original order.`,
    },
    thinkAbout: [
      "A second call to rank(items) after the first. What is there left to sort?",
      "A hidden test that reads the input again after your function returns.",
      "sort on a shallow copy. What is shared if the objects inside the array are later mutated?",
    ],
  },
  {
    id: "q-equality-and-concat",
    conceptId: "equality-and-concat",
    phase: "Bugs",
    title: "A numeric id that arrived as text",
    difficulty: "easy",
    prompt: `A query parameter arrives as the string "5". The task is to return that id plus 1, as a number, and to treat it as equal to the number 5 only after conversion. The code under review does id + 1 and id == 5. Say what each expression produces, why both mislead, and what the numeric result of the task is. Use === after a conversion you have checked with Number.isFinite.`,
    signature: `function nextId(id: string): number`,
    sample: {
      input: `id: "5"`,
      output: `6`,
    },
    thinkAbout: [
      "What \"5\" + 1 evaluates to, and its type.",
      "What \"5\" == 5 and \"5\" === 5 each are.",
      "id is \"foo\". What should happen if Number is not finite?",
      "id is \"\" or \" 5 \" with a space.",
    ],
  },
  {
    id: "q-pagination-off-by-one",
    conceptId: "pagination-off-by-one",
    phase: "Bugs",
    title: "One page of a filtered list",
    difficulty: "medium",
    prompt: `You receive items, which are strings, plus page and pageSize. Pages start at 1. Filter is already done: items is the full filtered list. Sort is already done. Return { pageItems, total }. total is items.length before the slice. page 1 starts at index 0. The slice length is pageSize, and the end index passed to slice is exclusive. A page past the end returns an empty pageItems and the real total. pageSize less than 1 returns an empty pageItems and the real total. Work out page 1, page 3, and page 4 yourself. The sample is only page 2.`,
    signature: `function pageOf(items: string[], page: number, pageSize: number): { pageItems: string[]; total: number }`,
    sample: {
      input: `items: ["a","b","c","d","e","f","g","h","i","j"], page: 2, pageSize: 4`,
      output: `{ pageItems: ["e", "f", "g", "h"], total: 10 }`,
    },
    thinkAbout: [
      "Page 1. If you compute start as page * pageSize, which items do you skip?",
      "Page 3. How many items are left?",
      "Page 4. What is pageItems, and what is total?",
      "slice(start, start + pageSize - 1) on page 1. How many items come back?",
      "pageSize 0, and an empty items array.",
    ],
  },
  {
    id: "q-swallowed-error",
    conceptId: "swallowed-error",
    phase: "Bugs",
    title: "A crash that looks like a missing user",
    difficulty: "medium",
    prompt: `getUser(id) returns a user, returns null when the user does not exist, and throws when the database is down. This wrapper is already written. Do not repair it yet. Say what the caller observes for a missing user and for a database crash, and what the wrapper should return so those two outcomes stay different.

async function findUser(id) {
  try {
    return await getUser(id);
  } catch (e) {
    return undefined;
  }
}`,
    signature: `async function findUser(id: number): Promise<User | null>`,
    sample: {
      input: `getUser(4) throws "database down"`,
      output: `undefined. The caller cannot tell this from a path that returned undefined, and a thrown failure has been turned into a quiet miss.`,
    },
    thinkAbout: [
      "getUser(4) returns null. What does the caller see, compared with the throw?",
      "A success value that is also allowed to be undefined. Why is that a problem for this catch?",
      "What a result object { ok: false, error } keeps that undefined does not.",
      "Rethrowing. When is that the contract instead?",
    ],
  },
  {
    id: "q-concurrency-limit",
    conceptId: "concurrency-limit",
    phase: "Async",
    title: "Three loads at a time, input order out",
    difficulty: "medium",
    prompt: `getUser(id) is independent. You receive 1000 ids and a cap of 3. At most 3 calls are in flight. When one settles, the next id starts. Return the users in input order. If ids[0] is the slowest call, it still occupies result[0]. One rejection fails the whole call. Do not start all 1000 promises at once.`,
    signature: `async function loadUsersCapped(ids: number[], cap: number): Promise<User[]>`,
    sample: {
      input: `ids: [1, 2, 3, 4], cap: 2
getUser(2) finishes before getUser(1)`,
      output: `[user1, user2, user3, user4]`,
    },
    thinkAbout: [
      "How many calls are running after the first of a cap-2 batch finishes?",
      "Awaiting a fixed batch of 3, then the next 3. What does a slow item in the first batch do to the fourth id?",
      "Pushing into the result array in the order calls finish. Where does user1 land if it finishes last?",
      "cap 1. Is that the same as a loop of await?",
      "ids is empty.",
    ],
  },
  {
    id: "q-timeout-with-race",
    conceptId: "timeout-with-race",
    phase: "Async",
    title: "Give up waiting, not the request",
    difficulty: "medium",
    prompt: `getUser(id) usually returns in about 50ms and sometimes never settles. loadUser(id) must return the user when the call finishes within 200ms. If it is still pending at 200ms, return { ok: false, reason: "timeout" }. Use a race against a timer. The original getUser call is not cancelled when you stop waiting. Do not start a second getUser on timeout.`,
    signature: `async function loadUser(id: number): Promise<{ ok: true; user: User } | { ok: false; reason: "timeout" }>`,
    sample: {
      input: `getUser(1) resolves in 50ms with Ana`,
      output: `{ ok: true, user: Ana }`,
    },
    thinkAbout: [
      "getUser is still pending at 200ms. What do you return, and is that call still running?",
      "Why a retry immediately after timeout would start a second request beside the first.",
      "The timer and the user resolve in the same moment. Which contract do you want to win?",
      "A getUser that rejects at 50ms. Is that a timeout or the underlying error?",
    ],
  },
  {
    id: "q-retry-once",
    conceptId: "retry-once",
    phase: "Async",
    title: "Two tries, then the error stands",
    difficulty: "medium",
    prompt: `pay() returns a promise of { id: string } or rejects. charge() may call pay at most twice. If the first call rejects and the second fulfills, return that charge. If the second call also rejects, the caller sees that second error. Do not call pay a third time. A successful first call is not retried.`,
    signature: `async function charge(): Promise<{ id: string }>`,
    sample: {
      input: `First pay() rejects. Second pay() returns { id: "ch_1" }.`,
      output: `{ id: "ch_1" }`,
    },
    thinkAbout: [
      "Both calls reject. Which error does the caller see, and how many times was pay called?",
      "The first call succeeds. How many times was pay called?",
      "A busy loop between tries, versus a timer, if a delay were required.",
      "An error the statement called permanent. Would you still use the second try?",
    ],
  },
  {
    id: "q-map-versus-nested-loops",
    conceptId: "map-versus-nested-loops",
    phase: "Performance",
    title: "Attach a customer without a nested scan",
    difficulty: "medium",
    prompt: `You receive orders { id, customerId } and customers { id, name }. Return one row per order, in order order: { orderId, customerName }. customerName is null when no customer has that id. A nested scan passes a sample of 20 orders and 20 customers. The hidden performance case has about 20,000 of each. Say what that nested scan costs, and what you index so each order is one lookup. Do not change the inputs.`,
    signature: `function withCustomerNames(orders: Order[], customers: Customer[]): { orderId: number; customerName: string | null }[]`,
    sample: {
      input: `orders: [{ id: 10, customerId: 2 }, { id: 11, customerId: 9 }]
customers: [{ id: 2, name: "Bo" }]`,
      output: `[
  { orderId: 10, customerName: "Bo" },
  { orderId: 11, customerName: null }
]`,
    },
    thinkAbout: [
      "About how many checks a loop inside a loop does at 20,000 by 20,000.",
      "Two customers with the same id. Which name do you keep?",
      "customers is empty.",
      "orders is empty.",
      "Sorting on every order instead of indexing once.",
    ],
  },
  {
    id: "q-sliding-window",
    conceptId: "sliding-window",
    phase: "Performance",
    title: "Three events inside ten minutes",
    difficulty: "medium",
    prompt: `You receive events { userId, ts }. ts is a number of minutes. Return the user ids that have at least three events inside some span of 10 minutes, inclusive. A span from t to t+10 counts. Times are not sorted, and they are not grouped. Return the qualifying user ids in ascending numeric order. A user with three events at 0, 4, and 9 qualifies. A user whose closest three events are more than 10 minutes apart does not. Do this without comparing every pair.`,
    signature: `function burstyUsers(events: { userId: number; ts: number }[]): number[]`,
    sample: {
      input: `[
  { userId: 1, ts: 9 },
  { userId: 1, ts: 0 },
  { userId: 2, ts: 0 },
  { userId: 1, ts: 4 },
  { userId: 2, ts: 50 }
]`,
      output: `[1]`,
    },
    thinkAbout: [
      "Events for one user that are not adjacent in the input. Do you still see 0, 4, and 9 together?",
      "Three events at 0, 10, and 10. Does inclusive 10 minutes qualify?",
      "Three events at 0, 11, and 12.",
      "A user with only two events.",
      "Two qualifying users. What order are their ids in?",
    ],
  },
  {
    id: "q-ttl-cache",
    conceptId: "ttl-cache",
    phase: "Performance",
    title: "Load again only when the entry is stale",
    difficulty: "medium",
    prompt: `Create a cache with get(key, nowMs). On a miss, or when nowMs is greater than or equal to the stored expiresAt, call load(key) and store { value, expiresAt: nowMs + 1000 }. Otherwise return the stored value and do not call load. A read at nowMs 500 of an entry with expiresAt 1000 must not load. A read at nowMs 1001 must load. Presence in the map is not enough. The ttl is 1000 milliseconds. You do not need eviction for this question.`,
    signature: `function createCache(load: (key: string) => string): { get(key: string, nowMs: number): string }`,
    sample: {
      input: `get("user:1", 0) loads "Ana" and stores expiresAt 1000
get("user:1", 500)
get("user:1", 1001) loads again`,
      output: `"Ana", then "Ana" from the cache, then whatever load returns the second time. load ran twice.`,
    },
    thinkAbout: [
      "A get at exactly expiresAt. Is that still fresh, or a miss?",
      "Two different keys. Does a fresh key reload because another key expired?",
      "load returns a new string on the second call. Which value does the following get, before the new expiry, return?",
      "Checking only that the key is in the Map.",
    ],
  },
  {
    id: "q-reconcile-snapshots",
    conceptId: "reconcile-snapshots",
    phase: "Data",
    title: "What changed between two snapshots",
    difficulty: "medium",
    prompt: `You receive oldRows and newRows. Each row is { id, city }. Return { added, removed, changed }. added is ids present in newRows and absent from oldRows. removed is ids present in oldRows and absent from newRows. changed is ids present in both whose city differs. All three arrays are ascending by id. Two rows with the same id and the same city are not a change, even if the object keys were written in a different order. If an id is duplicated inside one snapshot, the later row wins.`,
    signature: `function diffCities(oldRows: Row[], newRows: Row[]): { added: number[]; removed: number[]; changed: number[] }`,
    sample: {
      input: `oldRows: [{ id: 1, city: "Lisbon" }, { id: 2, city: "Porto" }]
newRows: [{ id: 2, city: "Braga" }, { id: 3, city: "Faro" }]`,
      output: `{ added: [3], removed: [1], changed: [2] }`,
    },
    thinkAbout: [
      "Id 2 has city Porto in both snapshots. Is it changed?",
      "The same fields built as { city, id } versus { id, city }. Does key order make a false change if you compare with JSON.stringify?",
      "An id only in oldRows, and an id only in newRows.",
      "Both arrays empty.",
      "oldRows contains id 2 twice, Porto then Lisbon, and newRows has id 2 Lisbon.",
    ],
  },
];

export function questionsFor(conceptId: string): Question | undefined {
  return questions.find((question) => question.conceptId === conceptId);
}
