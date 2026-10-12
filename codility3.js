/**
 * Codility-style Node.js task: keep valid rows and report the rejects.
 *
 * Implement importRows. Do not change the checks at the bottom.
 *
 * You are given rows. Each item might be anything.
 * A valid row is a plain object, not null and not an array, with:
 *   id   — an integer greater than or equal to 1
 *   name — a string. Trim it. After trimming, it must not be empty.
 *   qty  — an integer greater than or equal to 0. 0 is valid.
 *
 * A number stored as a string is invalid. "2" is not a qty. "1" is not an id.
 *
 * Check each row in this order and keep the first failure only:
 *   "not a record"  — null, an array, or any value that is not a plain object
 *   "id"
 *   "name"
 *   "qty"
 *
 * Return:
 *   {
 *     accepted: { id, name, qty }[],
 *     rejected: { index, reason }[]
 *   }
 * accepted uses the trimmed name and stays in input order.
 * rejected stays in input order. index is the position in rows.
 * An empty rows array returns { accepted: [], rejected: [] }.
 * Do not change rows.
 *
 * Example:
 *   importRows([
 *     { id: 1, name: "  Ana ", qty: 0 },
 *     null,
 *     { id: 2, name: "Bo", qty: "2" },
 *   ])
 *   // {
 *   //   accepted: [{ id: 1, name: "Ana", qty: 0 }],
 *   //   rejected: [
 *   //     { index: 1, reason: "not a record" },
 *   //     { index: 2, reason: "qty" },
 *   //   ],
 *   // }
 */

import assert from "node:assert/strict";

export function importRows(rows) {
  let accepted = [];
  let rejected = [];
  for (let i = 0; i < rows.length; i++) {
    let rowType = typeof rows[i];
    if (rows[i] === null || Array.isArray(rows[i])) {
      rejected.push({ index: i, reason: "not a record" });
    } else if (rows[i]["id"] < 1 || !Number.isInteger(rows[i]["id"])) {
      let val = rows[i]["id"];
      let type = typeof rows[i]["id"];
      rejected.push({ index: i, reason: "id" });
    } else if (!rows[i]["name"] || rows[i]["name"].trim().length < 1) {
      rejected.push({ index: i, reason: "name" });
    } else if (!Number.isInteger(rows[i]["qty"]) || rows[i]["qty"] < 0) {
      rejected.push({ index: i, reason: "qty" });
    } else if (rows[i]["name"] === "not a record") {
      rejected.push({ index: i, reason: "not a record" });
    } else {
      let trimmed = rows[i]["name"].trim();
      accepted.push({ id: rows[i]["id"], name: trimmed, qty: rows[i]["qty"] });
    }
  }

  return { accepted, rejected };
}

/**
 * Codility-style Node.js task: add dollar strings as integer cents.
 *
 * Implement totalCents. Do not change the checks at the bottom.
 *
 * You are given amounts, an array of strings. Return the sum of the valid
 * amounts as an integer number of cents. Skip invalid strings.
 *
 * Trim spaces first. A valid amount is an optional leading "-", then digits,
 * then an optional "." and one or two digits.
 *   "10"     → 1000 cents
 *   "10.2"   → 1020 cents. One digit after the dot is tenths of a dollar.
 *   "10.25"  → 1025 cents
 *   "0"      → 0. This is valid.
 *   "0.00"   → 0. This is valid.
 *   "-1.50"  → -150 cents
 *
 * Invalid, and skipped:
 *   "1.005"   more than two digits after the dot. Do not round.
 *   "10."     a dot with no digits after it
 *   ".50"     a dot with no digits before it
 *   "10.2.3"
 *   ""
 *   "nope"
 *
 * An empty array returns 0.
 * Do the arithmetic in cents. Number("10.25") * 100 is not exact for every
 * amount. Split the string and convert the dollar and cent parts.
 *
 * Example:
 *   totalCents(["10.25", "0.10", "3", "nope", "0.5", "1.005"])
 *   // 1385
 *   // 1025 + 10 + 300 + 50
 */

export function totalCents(amounts) {
  console.log("raw", amounts);
  let amount = 0;
  if (amounts.length === 0) return amount;
  let values = [];
  for (let i = 0; i < amounts.length; i++) {
    let item = amounts[i].trim();
    let containNum = /[0123456789]/.test(item); //get rid of non-numbers
    let containLet = /[A-Za-z]/.test(item);
    let hasDot = /[.]/.test(item);
    let hasminus = /[-]/.test(item);
    let int = Number.isInteger(Number(item));
    let dotStart = item[0] === ".";
    if (containLet || !containNum || dotStart || Number(item) === 0) {
      continue;
    }
    if (!hasDot && !hasminus && int) {
      item = parseInt(item, 10) * 100;
      amount = amount + item;
      continue;
    }
    if (hasDot) {
      let idx = item.indexOf(".");
      let len = item.length - 1;
      if (len - idx <= 2 && len - idx > 0) {
        let num = Number(item);
        item = Number(item) * 100;
        amount = amount + item;
        continue;
      }
    }
  }
  console.log({ amount });
  return amount;
}

/**
 * Codility-style Node.js task: merge overlapping meetings.
 *
 * Implement booked. Do not change the checks at the bottom.
 *
 * You are given meetings. Each item is { start, end }. start and end are
 * minutes from midnight, and end is greater than start. The list may be
 * unsorted. Ranges may overlap.
 *
 * Return the merged ranges, sorted by start. Two ranges merge when they
 * overlap or when they touch. An empty list returns [].
 * Do not change meetings.
 *
 * Example:
 *   booked([
 *     { start: 5, end: 8 },
 *     { start: 1, end: 3 },
 *     { start: 2, end: 4 },
 *     { start: 10, end: 12 },
 *   ])
 *   // [
 *   //   { start: 1, end: 4 },
 *   //   { start: 5, end: 8 },
 *   //   { start: 10, end: 12 },
 *   // ]
 *   // 1–3 and 2–4 overlap, so they become 1–4.
 *   // 5–8 starts after 4, so it stays separate.
 */

export function booked(meetings) {
 // console.log({ meetings });
  if (meetings.length < 1) return [];

  const sorted = [...meetings].sort((a, b) => a["start"] - b["start"]);
  console.log({sorted})
  let obj = {};
  let final = [];
  let y = 0;
  let already;
  for (let i = 0; i < sorted.length; i++) {
    let starting = sorted[i]["start"];
    let ending = sorted[i]["end"];

    if (
      i + 1 < sorted.length &&
      sorted[i + 1]["start"] <= sorted[i]["end"] &&
      sorted[i]["end"] < sorted[i + 1]["end"]
    ) {
      obj[i] = i + 1;
    } else {
      obj[i] = i;
    }
  }
  let used = []
  const arrClasses = Object.entries(obj)
  let latest 
  for(let i=0; i<arrClasses.length; i++){
    let st = Number(arrClasses[i][0])
    let en = arrClasses[i][1]
    let endTime = sorted[en]['end']
    if(latest > endTime) continue 
    if (!used.includes(i)){
      if(st === en || i === arrClasses - 1){
        final.push(sorted[st])
        used.push(i)
        latest = sorted[en]['end']
      } else {
        final.push({'start': sorted[st]['start'], 'end': sorted[en]['end']})
        used.push(i+1)
        latest = sorted[en]['end']
      }
    }
  }
  console.log({final})
  return final;
}

// --- checks (node codility3.js) ---

function check() {
  assert.deepEqual(importRows([]), { accepted: [], rejected: [] });

  const rows = [
    { id: 1, name: "  Ana ", qty: 0 },
    null,
    { id: 2, name: "Bo", qty: "2" },
    ["not", "a", "record"],
    { id: 0, name: "No", qty: 1 },
    { id: 3, name: "   ", qty: 4 },
    { id: 4, qty: 1 },
    { id: 5, name: "Cy", qty: -1 },
    { id: 6, name: "Dee", qty: 1.5 },
    { id: "7", name: "Eve", qty: 2 },
  ];
  const snapshot = structuredClone(rows);
  assert.deepEqual(importRows(rows), {
    accepted: [{ id: 1, name: "Ana", qty: 0 }],
    rejected: [
      { index: 1, reason: "not a record" },
      { index: 2, reason: "qty" },
      { index: 3, reason: "not a record" },
      { index: 4, reason: "id" },
      { index: 5, reason: "name" },
      { index: 6, reason: "name" },
      { index: 7, reason: "qty" },
      { index: 8, reason: "qty" },
      { index: 9, reason: "id" },
    ],
  });
  assert.deepEqual(rows, snapshot, "do not change rows");

  assert.deepEqual(
    importRows([
      { id: 2, name: "Bo", qty: -1, extra: true },
      { id: 8, name: " Fay ", qty: 3 },
    ]),
    {
      accepted: [{ id: 8, name: "Fay", qty: 3 }],
      rejected: [{ index: 0, reason: "qty" }],
    },
  );

  checkTotalCents();
  checkBooked();

  console.log("all checks passed");
}

function checkTotalCents() {
  assert.equal(totalCents([]), 0);
  assert.equal(totalCents(["0", "0.00", "nope"]), 0);
  assert.equal(
    totalCents(["10.25", "0.10", "3", "nope", "0.5", "1.005"]),
    1385,
  );
  assert.equal(totalCents(["  -1.50 ", "12.50"]), 1100);
  assert.equal(totalCents(["10.", ".50", "10.2.3", "", "1.005"]), 0);
  assert.equal(totalCents(["0.5", "-0.05"]), 45);
}

function checkBooked() {
  assert.deepEqual(booked([]), []);

  const meetings = [
    { start: 5, end: 8 },
    { start: 1, end: 3 },
    { start: 2, end: 4 },
    { start: 10, end: 12 },
  ];
  const snapshot = structuredClone(meetings);
  assert.deepEqual(booked(meetings), [
    { start: 1, end: 4 },
    { start: 5, end: 8 },
    { start: 10, end: 12 },
  ]);
  assert.deepEqual(meetings, snapshot, "do not change meetings");

  assert.deepEqual(
    booked([
      { start: 4, end: 6 },
      { start: 1, end: 4 },
    ]),
    [{ start: 1, end: 6 }],
  );

  assert.deepEqual(
    booked([
      { start: 3, end: 4 },
      { start: 1, end: 10 },
    ]),
    [{ start: 1, end: 10 }],
  );
}

const isMain =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));
if (isMain) {
  try {
    check();
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  }
}
