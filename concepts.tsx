/**
 * Proxify Codility — concept sheet.
 *
 * Read this before any practice problems. Each entry explains the idea,
 * when a task needs it, and how to approach it. Nothing here is a problem
 * to solve.
 *
 * Order: judge, then data shaping, then parsing, then async, then the
 * bugs those tasks hide, then performance. Each entry includes one
 * example. The example is a picture of the idea, not a problem to solve.
 */

export type Concept = {
  id: string;
  name: string;
  phase: "Judge" | "Data" | "Parsing" | "Async" | "Bugs" | "Performance";
  /** What the idea actually is. */
  what: string;
  /** A concrete picture of the idea. Not a task. */
  example: string;
  /** When this shows up in a 3-task Node screen. */
  when: string;
  /** How to think about it, in order. Not a solution. */
  how: string[];
  /** The mistakes that fail hidden tests. */
  traps: string[];
};

export const concepts: Concept[] = [
  {
    id: "what-the-judge-measures",
    name: "What Codility measures",
    phase: "Judge",
    what: "A task is a function with a fixed input and a fixed return shape. Codility runs your function against cases you can see and cases you cannot. Correctness is one score. Performance on large inputs is another. A person at Proxify may also read the code.",
    example: `The visible sample is [1, 2, 2] and the expected return is 2, the value that repeats. A hidden case is [] and expects null. Another is [5] and expects 5. A function written only for the sample returns undefined on [] and loses that hidden case, even though the sample you clicked Run on is green.`,
    when: "Every task. The sample cases in the statement are the easy ones. Hidden cases cover empty input, one item, duplicates, bad fields, and large lists.",
    how: [
      "Read the return type before writing anything. Array, object, number, and string are different answers.",
      "Name the cases that would embarrass a happy-path solution: empty, one element, duplicates, missing fields, ties.",
      "Get a correct simple version first. Speed up only if the statement implies a large list.",
      "A finished simple function scores more than an unfinished clever one.",
    ],
    traps: [
      "Trusting the sample and never imagining an empty list.",
      "Changing the input array, then failing a later test that still needs the original.",
      "Returning the right values in the wrong shape.",
    ],
  },
  {
    id: "basic-toolbox",
    name: "Basic toolbox",
    phase: "Judge",
    what: "These tasks use a small set of mechanics. The score depends on applying the mechanic the statement asked for: the return shape, the sort key, and whether a promise was actually started.",
    example: `A job fulfills with 0. The object to return is { ok: true, value: 0 }. if (value) skips that 0, so the slot stays empty. await task waits for the function itself and never starts the job. await task() starts it. A sort of (a, b) => a - b puts the smaller number first. The statement "sort by units descending" wants (a, b) => b - a.`,
    when: "Every task. Read the return shape and the sort sentence before writing the loop.",
    how: [
      "Match the return shape exactly. { ok: true, value } is a different answer from the raw value. An empty input usually returns []. Build a new array or object and leave the inputs unchanged.",
      "0 is a real answer. if (value) skips it. Test existence with value === undefined or key in object.",
      "a - b sorts numbers low to high. b - a sorts high to low. A tie uses a second comparison: b.units - a.units || a.productId - b.productId.",
      "Store one total per id in an object or Map. Object keys are strings, so use Number when you build the result. Object.entries walks integer keys in numeric order, which can look like a finished sort.",
      "task is the function. task() starts the job. await that call. Return the promise, or await it, when the caller needs the result. try/catch around await receives the rejection. Store that error.",
      "Promise.all waits for every job. Promise.race settles with the first one to finish. setTimeout returns a timer id. Wait with await new Promise((resolve) => setTimeout(resolve, ms)).",
      "A for loop fits a list of operations. A while loop fits \"while attempts remain.\" Take the next index and advance it before any await. += updates a total. Math.min and Math.max pick a bound.",
      "Number(text) parses a whole numeric string. parseInt(text, 10) stops at the first non-digit.",
    ],
    traps: [
      "Sorting balances from low to high and putting zeros at the end, when the statement sorts by account id.",
      "Sorting soldUnits from low to high when the statement says units descending.",
      "Treating 0 as missing.",
      "Awaiting a function without calling it, so the job never starts and the caller receives undefined.",
    ],
  },
  {
    id: "group-and-sort",
    name: "Group and sort",
    phase: "Data",
    what: "Many rows belong to a few keys. You collapse each key into one summary (a total, a count, a list), then you order those summaries.",
    example: `Rows: user 2 paid 10, user 2 paid 5, user 1 refunded 40, user 3 paid 10. One pass keeps paid totals only: user 2 → 15, user 3 → 10. Sort those summaries by total descending. Result: [{ userId: 2, total: 15 }, { userId: 3, total: 10 }]. User 1 never becomes a group.`,
    when: "The easy warmup. Orders per customer, events per user, paid totals, top customers.",
    how: [
      "Decide the group key first. Often userId, not the row id.",
      "Walk the rows once. Keep a Map from key to the running summary.",
      "Skip rows that do not belong, such as a status other than paid, while you walk.",
      "Turn the Map into an array and sort that array. Sort the groups, not the original rows, unless the statement says otherwise.",
      "Write the sort rule in words before code: highest total first, and if totals match, smaller userId first.",
    ],
    traps: [
      "Sorting the raw rows and hoping the groups come out ordered.",
      "Using an object as a map when the key is a number. Object keys become strings, and the order is not the order you inserted.",
      "Forgetting a tie-break. Two customers with the same total must still have a defined order.",
    ],
  },
  {
    id: "merge-by-id",
    name: "Merge by id",
    phase: "Data",
    what: "Two lists describe the same entities. You pair them by id and produce one list. One side can be missing.",
    example: `Users, in this order: { id: 1, name: "Ana" }, { id: 2, name: "Bo" }. Profiles: { id: 2, city: "Lisbon" }, { id: 3, city: "Porto" }. Index profiles by id. Walk users. Ana has no profile, Bo has Lisbon. If the task keeps user order and attaches a city when it exists: [{ id: 1, name: "Ana", city: null }, { id: 2, name: "Bo", city: "Lisbon" }]. Porto stays out because no user has id 3.`,
    when: "Join users with their profiles, apply a patch onto a record, or combine a catalog with stock counts.",
    how: [
      "Index the lookup side in a Map by id, so each pair is a single lookup.",
      "Walk the side that decides the output order. That is usually the list the statement says to preserve.",
      "For each id, decide the three outcomes in advance: only on the left, only on the right, on both.",
      "Copy fields into a new object. Leave the inputs unchanged.",
    ],
    traps: [
      "Nested loops that scan the second list for every row of the first. Correct on samples, slow on large lists.",
      "Assuming every id exists on both sides.",
      "Letting a later duplicate id silently overwrite an earlier one without deciding which wins.",
    ],
  },
  {
    id: "normalize",
    name: "Normalize",
    phase: "Data",
    what: "Two strings can mean the same thing and still differ in case, spaces, or accents. Normalizing is the step that makes them comparable before you count or match them.",
    example: `Tags: " Node.js ", "node.js", "NODE.JS", "Node". Trim, then lowercase. The first three become the key "node.js". "Node" becomes "node". Distinct keys: 2. If the task asks for the original text of the first sighting, you return " Node.js " for that key and still compare with "node.js".`,
    when: "Unique emails, tags, city names, or search keys. Also before you put a string into a Set or use it as a Map key.",
    how: [
      "Trim ends first. Then decide case. Then decide accents.",
      "Apply the same function to every value you will compare. A key and a query that are normalized differently will not match.",
      "Keep the original string if the caller needs it back. Compare on the normalized form, return the original when the statement asks for the user's text.",
      "Put the normalized form in a Set when the question is how many distinct values.",
    ],
    traps: [
      "Trimming only one side.",
      "Counting 'São Paulo' and 'Sao Paulo' as two cities when the task treats accents as the same.",
      "Lowercasing for comparison and then returning the lowercased text when the task wanted the original display value.",
    ],
  },
  {
    id: "count-with-map",
    name: "Counting with Map",
    phase: "Data",
    what: "A Map stores a running answer per key. The key can be an id, a normalized string, or a pair you join into one string. The value can be a count, a first index, a total, or the last time you saw the key.",
    example: `Votes: ["a", "b", "a", "a", "b"]. Start an empty Map. a → 1, b → 1, a → 2, a → 3, b → 2. When the loop ends the Map is { a: 3, b: 2 }. Asking "how many a" is a lookup, not another walk of the array.`,
    when: "Frequency, presence, first occurrence, last occurrence, and totals. This is the default tool once a task says 'for each' or 'per user'.",
    how: [
      "Ask what the key is and what you must remember about it. If you only need presence, a Set is enough. If you need a number or a record, use a Map.",
      "One pass: if the key is missing, start it; if it is present, update it.",
      "After the pass, read the Map. Do not scan the whole array again to answer a question the Map already holds.",
    ],
    traps: [
      "Using an array includes() check inside the loop. That turns one pass into nested scans.",
      "Forgetting that Map preserves insertion order, which matters when the result must follow first-seen order.",
      "Storing only a count when the task later asks for the original item. Store the item the first time you see the key.",
    ],
  },
  {
    id: "dedupe-keep-order",
    name: "Dedupe while keeping order",
    phase: "Data",
    what: "Remove repeats and keep the first time each value appeared. The surviving order is the order of first occurrence, not sorted order.",
    example: `Ids: [3, 1, 3, 2, 1]. Walk left to right with a Set. 3 is new, 1 is new, 3 is already in, 2 is new, 1 is already in. Result: [3, 1, 2]. A sort would produce [1, 2, 3], which answers a different question.`,
    when: "Unique ids in the order they arrived. Distinct tags. A feed that should not show the same item twice.",
    how: [
      "Walk from left to right with a Set of values already emitted.",
      "If the Set has the value, skip it. If not, append it to the result and add it to the Set.",
      "If equality is fuzzy (case, spaces), the Set stores the normalized form, and the result stores whatever the statement wants returned.",
    ],
    traps: [
      "Sorting to bring duplicates together, which destroys arrival order.",
      "Keeping the last copy instead of the first, or the reverse of what the statement says.",
    ],
  },
  {
    id: "lookup-one-pass",
    name: "Find a pair with one pass",
    phase: "Data",
    what: "You need two items that satisfy a relationship, such as two amounts that add up to a target. A Map remembers what you have already seen so each new item is one lookup, not a scan of the past.",
    example: `Amounts [2, 7, 11, 15], target 9. See 2, partner would be 7, Map is empty, store 2. See 7, partner is 2, and 2 is in the Map. The pair is 2 and 7. You never compare 11 or 15 with the earlier numbers.`,
    when: "Pairing, complements, 'is there another row with this id'. Less common here than grouping, and it uses the same Map habit.",
    how: [
      "For each item, compute what partner would finish the job.",
      "Look up that partner in the Map of items already seen.",
      "If it is there, you have the pair. If not, record the current item and continue.",
      "Decide before coding whether an item may pair with itself, and whether the same index may be used twice.",
    ],
    traps: [
      "Checking every later item with a second loop.",
      "Recording the current item before the lookup, so a value pairs with itself.",
    ],
  },
  {
    id: "comparator-tie-break",
    name: "Sort with an explicit tie-break",
    phase: "Data",
    what: "A sort needs a total order: for any two results, one comes first, or they are truly equal. The primary key is the business rule. The tie-break is a stable second key so the order does not depend on engine luck.",
    example: `Rows: { id: 4, score: 10 }, { id: 1, score: 10 }, { id: 2, score: 8 }. Rule: higher score first, and if scores match, smaller id first. Order: id 1, id 4, id 2. A comparator that only looks at score may put id 4 before id 1. sort() with no comparator compares them as strings and is a third, wrong order.`,
    when: "Top customers, paginated lists, any 'highest first' result. Hidden tests often include two rows that tie.",
    how: [
      "Write the rule in a sentence. Example: larger amount first; if amounts are equal, smaller id first.",
      "Compare numbers as numbers. A default string sort puts 10 before 2.",
      "Return a negative number, zero, or a positive number from the comparator. Compare with < and > when values can be large, because subtracting two big numbers can mis-order.",
      "Sort a copy when the caller still needs the input order.",
    ],
    traps: [
      "array.sort() with no comparator. It sorts as strings.",
      "A comparator that returns equal for different ids. The test can require a specific one of them first.",
      "Sorting in place and mutating the input.",
    ],
  },
  {
    id: "safe-json-parse",
    name: "Safe JSON.parse",
    phase: "Parsing",
    what: "JSON.parse throws on malformed text. A safe parse turns that throw into a result you control, so one bad payload does not abort the whole batch.",
    example: `Three lines: '{"id":1}', then not-json, then null. Line 1 becomes { id: 1 }. Line 2 throws, so you record "bad JSON" and continue. Line 3 parses cleanly to null, which is still the wrong shape, so validation rejects it afterward. One bad line does not stop the other two from being judged.`,
    when: "A field arrives as a string of JSON. A list of lines, some of them broken. Webhook bodies.",
    how: [
      "Call JSON.parse inside try/catch.",
      "On success, you still do not trust the value. An array, a number, or null is valid JSON and may be the wrong shape. Hand the value to validation.",
      "On failure, record a structured error and continue with the next item if the task is a batch.",
    ],
    traps: [
      "Catching the parse error and returning undefined, so the caller cannot tell bad JSON from an empty object.",
      "Parsing the same text on every iteration of a loop. Parse once, then reuse the value.",
    ],
  },
  {
    id: "validate-shape",
    name: "Validate shape",
    phase: "Parsing",
    what: "A value can exist and still be unusable. Validation checks required fields, types, and ranges, and returns a clear yes or no.",
    example: `{ id: 1, amount: 0 } can be valid, because 0 is a real amount. { id: 1 } fails with "amount missing". { id: 1, amount: -5 } fails with "amount negative". { id: 1, amount: "10" } fails with "amount not a number". if (amount) would also reject the valid 0.`,
    when: "Imports, form rows, API payloads, any task that says to skip or reject invalid records.",
    how: [
      "Return a small result: either the cleaned value, or a reason. Do not throw for input you expected to be dirty.",
      "Check presence, then type, then range. A missing field and a negative amount are different reasons.",
      "Build a new object with only the fields you accept. Drop extras unless the task says to keep them.",
    ],
    traps: [
      "Using truthiness. The number 0 and an empty string are valid in some tasks and fail an if (value) check.",
      "typeof null is 'object'. Test null before treating a value as a record.",
      "Throwing on the first bad row when the task asked for a report of every bad row.",
    ],
  },
  {
    id: "money-as-cents",
    name: "Money as integer cents",
    phase: "Parsing",
    what: "Binary floating point cannot store most decimal fractions exactly. 0.1 + 0.2 is not 0.3. Money stays exact if you count the smallest unit as an integer.",
    example: `Ten cents plus twenty cents. In dollars, 0.1 + 0.2 prints 0.30000000000000004, so === 0.3 is false. In cents, 10 + 20 = 30. Format 30 back to "0.30" only when the return type asks for a string.`,
    when: "Totals, refunds, splitting a bill, comparing prices.",
    how: [
      "Convert once at the boundary. 10.25 dollars becomes 1025 cents.",
      "Add, subtract, and compare the integers.",
      "Convert back to a decimal string only when the return type asks for one, and decide the rounding rule then.",
    ],
    traps: [
      "Summing dollars in number and comparing to a money literal with ===.",
      "Rounding on every addition instead of once at the end, which drifts.",
    ],
  },
  {
    id: "dates",
    name: "Dates",
    phase: "Parsing",
    what: "A date string without a timezone is ambiguous. Date parsing also depends on the format. The task must define what 'the same day' means.",
    example: `Two instants: 2024-03-10T00:30:00Z and 2024-03-10T23:30:00Z. On the UTC clock they are the same day. In a timezone behind UTC, 00:30Z is still March 9 locally. Pick one clock, compare the numbers, and use it for every row. The string "03/04/2024" does not sort as time; "2024-03-04" does.`,
    when: "Windows of time, expiry, events in the last 10 minutes, booking ranges.",
    how: [
      "Prefer an instant you already trust: a number of milliseconds, or an ISO string with Z.",
      "If the string has no zone, pick one interpretation, use it everywhere, and test it. Do not mix Date.parse on some rows and manual splits on others.",
      "Compare numbers. Subtracting two timestamps gives a duration.",
      "Invalid Date objects are real objects. Check the time value before using one.",
    ],
    traps: [
      "Sorting date strings that are not ISO. '03/04/2024' does not sort as time.",
      "Local midnight versus UTC midnight shifting a boundary event into the next day.",
    ],
  },
  {
    id: "filter-and-report-rejects",
    name: "Keep valid rows and count rejects",
    phase: "Parsing",
    what: "One pass splits input into the rows you accept and a record of the rows you refuse. The caller needs both, because silence hides data loss.",
    example: `Rows: { id: 1, qty: 2 }, { id: 2 }, { id: 3, qty: -1 }. Accepted: [{ id: 1, qty: 2 }]. Rejected: id 2 because qty is missing, id 3 because qty is negative. Returning only the accepted list hides that two rows were dropped.`,
    when: "Imports, cleanup, return the valid orders and how many were dropped.",
    how: [
      "Start two results: a list of accepted values, and a count or a list of reasons.",
      "For each row, validate. Push to one side or the other. Do not stop the loop on the first failure unless the statement says to.",
      "Return both. A function that only returns the good rows has thrown away the information the test may check.",
    ],
    traps: [
      "Filtering with a boolean check that cannot explain why a row died.",
      "Mutating a row to fix it when the task asked you to reject it.",
    ],
  },
  {
    id: "await-versus-promise-all",
    name: "Await in a loop versus Promise.all",
    phase: "Async",
    what: "Await pauses the function until that one promise settles. Promise.all starts many promises and waits until every one settles. The result array of Promise.all matches the input order, even if the work finishes out of order.",
    example: `getUser(1), getUser(2), and getUser(3) are independent, and each takes about 100ms. Await inside a loop takes about 300ms because each call waits for the previous one. Promise.all takes about 100ms. If getUser(3) finishes first, the result array is still [user1, user2, user3].`,
    when: "Load a user per id. Call an API per order. Any 'for each item, do something async'.",
    how: [
      "If each call depends on the previous result, await inside a for...of loop. The next call must wait.",
      "If the calls are independent, start them together with Promise.all so the total wait is the slowest call, not the sum.",
      "Promise.all rejects as soon as one promise rejects. The other results are discarded from your await, even if those calls succeed.",
      "Read the task: does one failure fail the batch, or do you still want the successes?",
    ],
    traps: [
      "Awaiting inside the loop when the calls do not depend on each other. The function is correct and much slower than it needs to be.",
      "Using Promise.all when a failure should not erase the successes.",
    ],
  },
  {
    id: "promise-all-settled",
    name: "Promise.allSettled",
    phase: "Async",
    what: "allSettled waits for every promise and never rejects because of a child. Each slot is either fulfilled with a value or rejected with a reason.",
    example: `Ids [1, 2, 3]. getUser(2) rejects. Promise.all throws, and the successes for 1 and 3 never reach your await. allSettled gives three slots: fulfilled, rejected, fulfilled. You can return [user1, user3] and report that id 2 failed, still in input order.`,
    when: "Partial failure. Skip broken ids and return the users you could load, in input order.",
    how: [
      "Map each id to a promise, pass that array to allSettled.",
      "Walk the settled array in order. Keep fulfilled values. Record rejected reasons if the return type asks for errors.",
      "The output index still lines up with the input index, so order is preserved without extra sorting.",
    ],
    traps: [
      "Assuming allSettled throws. It does not. You have to read each status yourself.",
      "Dropping the index and then being unable to say which id failed.",
    ],
  },
  {
    id: "foreach-async",
    name: "forEach does not wait",
    phase: "Async",
    what: "forEach calls your function and moves on. If that function is async, forEach receives a promise and ignores it. The surrounding function finishes while the work is still running.",
    example: `saveAll(ids) written as ids.forEach(async (id) => { await save(id); }) returns as soon as the callbacks are scheduled. The saves are still in flight, and a caller awaiting saveAll does not catch a failure from save. The same body in for (const id of ids) { await save(id); } does not resolve until each save has settled.`,
    when: "Bug-fix tasks, and any loop you are about to write over async work.",
    how: [
      "Use for...of with await when the work must be sequential.",
      "Use map to build an array of promises, then await Promise.all or allSettled, when the work may overlap.",
      "The caller of an async function must await it too. An async function always returns a promise.",
    ],
    traps: [
      "Writing await inside forEach and believing the outer function waits. The await waits only inside that callback.",
      "A test that passes because the sample is already resolved, then fails when the work is actually delayed.",
    ],
  },
  {
    id: "return-the-promise",
    name: "Return the promise",
    phase: "Async",
    what: "If a function starts async work and does not return that promise or await it, the caller thinks the function is done. The work continues with nobody watching.",
    example: `function load() { fetch("/user"); } returns undefined. The response arrives later, and the caller has nothing to await. return fetch("/user"), or an async function that returns await fetch("/user"), gives the caller the body and the rejection.`,
    when: "Wrappers around fetch, database calls, and helpers you are asked to fix.",
    how: [
      "Either mark the function async and await the call, or return the promise directly.",
      "After the change, the caller can await and a rejection becomes catchable.",
    ],
    traps: [
      "A function that looks synchronous in the caller and returns undefined while the real result arrives later.",
      "Catching inside the helper, logging, and returning nothing, so the caller cannot fail the request.",
    ],
  },
  {
    id: "try-catch-and-await",
    name: "try/catch only sees awaited failures",
    phase: "Async",
    what: "A rejection becomes a throw at the await. If you never await, try/catch in that function does not see the failure. The rejection surfaces later as an unhandled rejection.",
    example: `try { fetch("/user"); } catch (e) { return "down"; } does not return "down" when the network fails. The try block itself does not throw. try { await fetch("/user"); } catch (e) { return "down"; } does, because the rejection is thrown at the await.`,
    when: "Error-handling tasks. A catch that never runs.",
    how: [
      "Await inside the try, or return the promise to a caller who awaits.",
      "Decide which failures are expected. Expected bad input is a result object. Unexpected failure can still throw.",
    ],
    traps: [
      "try { promise } catch without await. The try block does not throw.",
      "An empty catch that turns a failure into undefined.",
    ],
  },
  {
    id: "async-loop-closure",
    name: "A shared variable in an async loop",
    phase: "Bugs",
    what: "var is one binding for the whole function. Several callbacks can read it after the loop has moved on, so they all see the final value. let declared inside the loop gives each iteration its own binding.",
    example: `for (var i = 0; i < 3; i++) { setTimeout(() => send(i), 0); } sends 3, 3, and 3, because every callback reads the one i after the loop finishes. for (let i = 0; i < 3; i++) sends 0, then 1, then 2. Each iteration has its own i.`,
    when: "A bug-fix where every request goes out with the last id.",
    how: [
      "Capture the value you need in a const inside the loop body before starting the async work.",
      "Prefer passing the value as an argument to a function, so the callback closes over that argument.",
    ],
    traps: [
      "var id in a for loop, then an async callback that reads id.",
      "A let declared once outside the loop and assigned on each iteration. Callbacks share that one binding too.",
    ],
  },
  {
    id: "do-not-mutate-input",
    name: "Do not mutate the input",
    phase: "Bugs",
    what: "The array or object you were given belongs to the caller. sort, splice, reverse, and field assignment change it. Later checks, and sometimes the same test run twice, still need the original.",
    example: `items is [{ score: 1 }, { score: 5 }]. rank does return items.sort(...). The returned order is score 5 then score 1, and the caller's items array is now in that order too. [...items].sort(...) returns the ranked copy and leaves items as score 1 then score 5.`,
    when: "Almost every pure function on this test. Also bug fixes where a helper sorts its argument.",
    how: [
      "Build a new array or a new object for the result.",
      "If you must sort, sort a shallow copy.",
      "If you must change a field, copy the row first.",
    ],
    traps: [
      "items.sort(...) as the first line.",
      "Deleting a property to clean a record the caller still holds.",
    ],
  },
  {
    id: "equality-and-concat",
    name: "Equality and accidental concatenation",
    phase: "Bugs",
    what: "== coerces types. + concatenates if either side is a string. Both turn a numeric task into a wrong answer that still looks plausible on small samples.",
    example: `A query param arrives as the string "5". "5" + 1 is the string "51", not 6. Number("5") + 1 is 6. "5" == 5 is true, and "5" === 5 is false. Convert once, check Number.isFinite, then use ===.`,
    when: "Totals, ids compared to numbers, query params that arrive as strings.",
    how: [
      "Use ===.",
      "Convert with Number once, then check Number.isFinite before arithmetic.",
      "If you need a string, build it on purpose. If you need a sum, both sides are numbers before the +.",
    ],
    traps: [
      "'5' + 1 is '51'.",
      "A count that grows as a string because the first value was a numeric string and you used +.",
    ],
  },
  {
    id: "pagination-off-by-one",
    name: "Pagination bounds",
    phase: "Bugs",
    what: "A page is a slice of a sorted, filtered list. The start index is page times pageSize, counting pages from the index the statement defines. The end index is start plus pageSize, capped at the list length.",
    example: `10 items, pageSize 4, pages start at 1. Page 1 is indexes 0 through 3. Page 2 is 4 through 7. Page 3 is 8 and 9. Page 4 is empty. Start for page 1 is (1 - 1) * 4 = 0. page * pageSize on page 1 starts at 4 and skips the first page. slice(0, 0 + 4 - 1) ends at index 3 exclusive, so it returns only three items.`,
    when: "List endpoints in function form: filter, sort, then return one page plus a total.",
    how: [
      "Filter first, sort second, slice last. The total is the length after filtering, before slicing.",
      "Write the page origin down. Page 1 and page 0 are different products.",
      "Define pageSize less than 1, a page past the end, and an empty filter result before coding. Past-the-end is an empty list, not a throw, unless the statement says to throw.",
    ],
    traps: [
      "Slicing the raw list, then filtering, so the page is short and the total is wrong.",
      "Using page * pageSize when pages start at 1, which skips the first page.",
      "A slice end that is start + pageSize - 1. slice's end index is exclusive, so that drops the last item.",
    ],
  },
  {
    id: "swallowed-error",
    name: "A catch that swallows the error",
    phase: "Bugs",
    what: "An empty catch, or a catch that returns undefined, hides the failure. The caller proceeds as if the work succeeded and produced nothing.",
    example: `getUser(id) throws because the database is down. catch (e) { return undefined } makes that look the same as a user who genuinely is not there. The caller stores "no user" and continues. Returning { ok: false, error: "database down" }, or rethrowing, keeps the failure visible.`,
    when: "Bug-fix tasks around I/O, parsing, and helpers.",
    how: [
      "If the failure is part of the contract, return it in the result.",
      "If the failure should stop the caller, rethrow or return a rejected promise.",
      "Log only if you also propagate. A log line is not handling.",
    ],
    traps: [
      "catch (e) { return undefined } on a function whose success value can also be undefined.",
      "Catching at the top of a batch and aborting rows that were fine.",
    ],
  },
  {
    id: "concurrency-limit",
    name: "A cap on how many run at once",
    phase: "Async",
    what: "Promise.all on ten thousand calls starts ten thousand operations. A cap keeps only N of them in flight. As each one finishes, the next waiting item starts. Results still line up with input order.",
    example: `1000 ids, cap 3. Only three getUser calls run at once. When one settles, id number 4 starts. If ids[0] is the slowest call, it still lands in result[0]. Completion order and input order are different, and the array is filled by index.`,
    when: "A medium task that says 'at most 3 at a time', or a list large enough that unbounded parallelism is the bug.",
    how: [
      "Keep the input index on each job so results can be written into a pre-sized array.",
      "Start N workers, or keep a counter of active jobs. When one finishes, pull the next index.",
      "Decide what a single failure does: fail the pool, or record the error and continue. That choice is the same all versus allSettled choice, applied to a pool.",
    ],
    traps: [
      "Awaiting a batch of N, then the next batch of N. That caps concurrency, but a slow item in a batch blocks the next batch from starting. A pool that refills on each completion stays full.",
      "Pushing results in completion order and returning them that way when the task wanted input order.",
    ],
  },
  {
    id: "timeout-with-race",
    name: "Timeout with Promise.race",
    phase: "Async",
    what: "Promise.race settles with whichever promise settles first. Pair the real work with a timer promise and you can fail the wait after a deadline. The underlying work is not cancelled. It keeps running.",
    example: `getUser(id) usually returns in 50ms. Race it with a promise that rejects at 200ms. A normal call wins, and you get the user. A call that is still pending at 200ms loses the race, and you see the timeout. That slow call is still running. A retry starts a second one beside it.`,
    when: "A call that must not hang the request. Rare as a whole task, common as a piece of one.",
    how: [
      "Race the operation against a promise that rejects or resolves after the deadline.",
      "If you need the winner to be an error, reject from the timer. If you need a result object, resolve the timer with a timeout marker.",
      "Remember you did not stop the original call. Do not start a retry that assumes the first call is gone.",
    ],
    traps: [
      "Believing race cancels the loser.",
      "A timer that never clears, so a local process stays busy. On Codility the return value matters more than that timer.",
    ],
  },
  {
    id: "retry-once",
    name: "Retry once",
    phase: "Async",
    what: "A transient failure gets one more attempt. A second failure is the result you return or throw. Retrying forever turns a dead dependency into a stuck test.",
    example: `pay() is allowed two attempts. First call rejects, second call returns { id: "ch_1" }. You return that object and do not call pay a third time. If the second call also rejects, that second error is what the caller receives.`,
    when: "A helper around a flaky call, with a stated attempt count.",
    how: [
      "Loop attempts from 1 to the maximum. Await each attempt inside try.",
      "On success, return immediately.",
      "On failure, if attempts remain, continue. If none remain, throw or return the error the contract specifies.",
    ],
    traps: [
      "Retrying successes, or retrying errors the task called permanent.",
      "Waiting with a busy loop. If you delay, use a timer.",
    ],
  },
  {
    id: "map-versus-nested-loops",
    name: "One pass beats a nested scan",
    phase: "Performance",
    what: "A loop inside a loop over the same list does work proportional to n times n. A Map lookup is one step. Codility's large cases fail the nested version even when the samples pass.",
    example: `20 orders and 20 customers, match each order to a customer by scanning the customer list. That is fine. 20,000 of each is about 400 million checks, and the performance case times out. Build a Map of customers by id once. Each order is then one lookup.`,
    when: "Any task whose statement allows a long list: events, orders, ids. If you feel the urge to find a match by scanning, index it.",
    how: [
      "Write the correct nested version only as a way to understand the rule. Then ask what you would need to remember so the inner scan disappears.",
      "That memory is a Map or a Set built in a first pass, or built as you go.",
      "Sort plus a single forward scan is the other standard shape, used when the relationship is about order or a range.",
    ],
    traps: [
      "includes, indexOf, or find inside a loop over a large array.",
      "Sorting on every iteration instead of once before the loop.",
    ],
  },
  {
    id: "sliding-window",
    name: "A window over sorted time",
    phase: "Performance",
    what: "Once events are sorted by time, a window is two indexes that only move forward. You expand the right side as time advances and pull the left side forward when the span is too wide. Each event enters and leaves once.",
    example: `One user's times, already sorted: 0, 4, 9, 12. The window is 10 minutes, and 3 events inside it qualify. When the right edge sits on 9, the left edge is still 0. The span is 9, and the events are 0, 4, and 9. Count is 3, so this user qualifies. You did not compare every pair of times.`,
    when: "Three events for the same user inside any 10 minutes. Bursts, rate limits, sessions.",
    how: [
      "Group by user first if the window is per user. Sort each user's times.",
      "Move the right index across the sorted times. Move the left index until the span fits.",
      "The answer is a property of that span: its length, whether it reached 3, the users for whom it did.",
      "Because both indexes only move forward, the work after sorting is one pass.",
    ],
    traps: [
      "For every event, scanning all other events for ones inside 10 minutes.",
      "Comparing unsorted times and missing a pair that is not adjacent in the input.",
    ],
  },
  {
    id: "ttl-cache",
    name: "A small in-memory cache",
    phase: "Performance",
    what: "A Map can remember a computed value and the time it stops being valid. On read, if the entry is missing or expired, compute again and store it. A least-recently-used cache adds a rule: when the Map is full, drop the key you have not used in the longest time. Map iteration order can represent that, if you delete and re-set a key on each use.",
    example: `get("user:1") at t = 0 misses, loads Ana, stores { value: "Ana", expiresAt: 1000 }. get at t = 500 returns Ana and does not load. get at t = 1001 is past expiry, so it loads again. Presence in the Map is not enough. The time has to be checked too.`,
    when: "A medium module: memoize a lookup, expire after a TTL, or cap the number of keys.",
    how: [
      "Separate the policy from the work. Get checks freshness, then either returns the stored value or calls the loader.",
      "Store the value and the expiry together.",
      "On a capacity cap, decide eviction at insert time, not at some later sweep, unless the task asks for a sweep.",
    ],
    traps: [
      "Returning an expired value because you checked presence and not time.",
      "Forgetting that a read of an LRU entry must count as use, or the wrong key gets evicted.",
    ],
  },
  {
    id: "reconcile-snapshots",
    name: "Reconcile two snapshots",
    phase: "Data",
    what: "You have an old set of records and a new set. The result is three groups: ids only in the new set (added), ids only in the old set (removed), and ids in both whose fields differ (changed).",
    example: `Old: { id: 1, city: "Lisbon" }, { id: 2, city: "Porto" }. New: { id: 2, city: "Braga" }, { id: 3, city: "Faro" }. Added: id 3. Removed: id 1. Changed: id 2, Porto to Braga. Id 2 is not added and not removed.`,
    when: "Sync jobs, what changed since last time, a medium data task.",
    how: [
      "Index the old records by id and the new records by id.",
      "Walk the new ids: missing from old means added; present means compare fields.",
      "Walk the old ids: missing from new means removed.",
      "Field comparison needs a rule for nested objects. If the task is flat fields, compare those fields one by one rather than relying on object identity.",
    ],
    traps: [
      "JSON.stringify on two objects with the same fields in different orders. Key order can make equal records look changed.",
      "Reporting a change for an id whose fields are the same.",
    ],
  },
];

/** Phases in the order to read them. */
export const phases = ["Judge", "Data", "Parsing", "Async", "Bugs", "Performance"] as const;

export function conceptsByPhase(phase: Concept["phase"]): Concept[] {
  return concepts.filter((concept) => concept.phase === phase);
}
