import fs from "fs";
const A = [3, -4, 5, 1, -6, 2, 1];

const equilibrium = (A) => {
  if (A.length === 1) return 1;
  if (A.length === 2) return -1;
  let sum = 0;
  for (let i = 0; i < A.length; i++) {
    sum = sum + A[i];
  }
  console.log("total", sum);
  for (let y = 0; y < A.length; y++) {
    if (sum + A[y] === 0) {
      return y;
    } else {
      sum = sum - A[y];
    }
  }
  return -1;
};

let delayArr = [];
let stop = true;

const tasks = [
  () => delay(100, "A"),
  () => delay(50, "B"),
  () => delay(200, "C"),
  () => delay(30, "D"),
];

function delay(ms, result) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(result), ms);
  });
}

async function runTasks(tasks, limit) {
  let results = new Array(tasks.length);
  let idx = tasks.length - 1;
  console.log({ results, idx });

  const worker = async () => {
    console.log("in worker");
    while (idx >= 0) {
      let id = tasks.length - 1 - idx;
      idx = idx - 1;
      console.log({ id });
      try {
        let data = await tasks[id](); // run the task, pauses for loop
        results[id] = data;
      } catch (error) {
        results[id] = error;
      }
    }
  };

  const pool = Math.min(limit, tasks.length);
  let workers = new Array(pool).fill(null).map(() => worker());

  await Promise.all(workers);

  return results;
}

runTasks(tasks, 2).then((finalResults) => {
  console.log("Done running everything:", finalResults);
});

// console.log("1");

// setTimeout(() => {
//   console.log("2");
// }, 0);

// Promise.resolve().then(() => {
//   console.log("3");
// });

// process.nextTick(() => {
//   console.log("4");
// });

// setImmediate(() => {
//   console.log("5");
// });

// Promise.resolve().then(() => {
//   console.log("6");
// });

// console.log("7");
let count = 0;
const saveUser = (user) => {
  count++;
  //console.log('user Saved', {count, user})
  return { count, user };
};

async function processUsers(users) {
  await Promise.all(
    users.map(async (user) => {
      const result = await saveUser(user);
      console.log({ result });
    }),
  );

  console.log("Finished");
}
const list = new Array(10).fill("user");

//processUsers(list);

const saveManyUsers = async (users, limit) => {
  const resultArr = new Array(users.length);
  let num = users.length - 1;
  const useIterator = users.entries();
  console.log({ useIterator });
  const worker = async () => {
    //while (num >= 0) {
    for (const [id, user] of useIterator) {
      console.log({ id, user });
      // let id = num;
      // num = num - 1;
      // let user = users[id];
      try {
        const res = await saveUser(user);
        resultArr[id] = res;
      } catch (err) {
        resultArr[id] = err;
      }
    }
  };
  // concurrent async workers
  const pool = Math.min(limit, users.length);
  const workers = new Array(pool).fill(null).map(() => worker());
  await Promise.all(workers);
  console.log(resultArr.length);
  console.log("completed 2");
  return resultArr;
};

// saveManyUsers(list, 3)
//   .then((res) => console.log({ res }))
//   .catch((err) => console.log({ err }));

let balance = 100;

async function updateBalance(amount) {
  console.log({ balance });
  await delay(100);

  balance = balance + amount;
  console.log("balance updated", { balance });
}

await Promise.all([updateBalance(50), updateBalance(30)]);

console.log(balance);

const timeoutCheck = (s) => {
  return new Promise((resolve) => setTimeout(resolve, s));
};
const successLog = [];
const failedLog = [];
const chargeCard = (payment, stopPmt) => {
  console.log("in payment", payment);
  return new Promise((resolve, reject) => {
    setTimeout(
      () => {
        resolve(payment);
      },
      stopPmt ? stopPmt : 9000,
    );
  });
};

async function processPayment(payment) {
  for (let i = 0; i < 3; i++) {
    console.log({ i });
    try {
      await Promise.race([
        chargeCard(payment[i], stopPmt).then((res) => {
          console.log("payment success 1", { i });
          const timestamp = Date.now();
          successLog.push({ res, timestamp, payment: payment[i] });
        }),
        timeoutCheck(stopPmt ? stopPmt + 100 : 6000).then(async (res) => {
          console.log("in second", payment[i]);
          await Promise.race([
            chargeCard(payment[i], stopPmt ? stopPmt + 2000 : 9000).then(() => {
              console.log("payment success 2", { i });
              const timestamp = Date.now();
              successLog.push({ timestamp, payment: payment[i] });
            }),
            timeoutCheck(stopPmt ? stopPmt + 200 : 10000).then((res) => {
              const timestamp = Date.now();
              failedLog.push({ timestamp, payment: payment[i] });
              throw new Error("api not responding for more than 10 seconds");
            }),
          ]);
        }),
      ]);
    } catch (err) {
      console.log("retrying...");
    }
  }
  console.log([successLog, failedLog]);
  return { successLog, failedLog };
}

const successKeys = {};

const chargeCard2 = (payment, obj) => {
  let idkey = obj.idempotencykey;
  if (!successKeys[idkey]) {
    return new Promise((resolve, reject) => {
      //new Promise because async
      setTimeout(
        () => {
          const paid = { payment: payment, date: Date.now() };
          successKeys[idkey] = paid;
          resolve(paid);
        },
        obj.timeout ? obj.timeout : 9000,
      );
    });
  } else {
    return Promise.resolve(successKeys[idkey]); //Promise.resolve because sync, already resolved
  }
};
import { randomUUID, randomBytes } from "crypto";

const processPayment2 = async (payments) => {
  let remainingPmts = payments.length;
  console.log("innnnnnnnnnnnnn", remainingPmts);

  const worker = async () => {
    while (remainingPmts > 0) {
      const idx = remainingPmts - 1;
      console.log({ idx });
      const idempotencykey = payments[idx]["key"];
      remainingPmts--;
      if (!successKeys[idempotencykey]) {
        try {
          const paid = await chargeCard2(payments[idx], {
            timeout: 5000,
            idempotencykey: idempotencykey,
          });
          console.log({ paid });
          if (paid) {
            successLog.push({
              date: Date.now(),
              idempotencykey: idempotencykey,
              paid: payments[idx],
            });
          }
        } catch (err) {
          if (err.timeout) {
            try {
              const paid = await chargeCard2(payments[idx], {
                timeout: 8000,
                idempotencykey: idempotencykey,
              });
              if (paid && !paid.key) {
                successLog.push({
                  date: Date.now(),
                  idempotencykey: idempotencykey,
                  paid: payments[idx],
                });
              }
            } catch (error) {
              failedLog.push({
                date: Date.now(),
                idempotencykey: idempotencykey,
                paid: payments[idx],
              });
            }
          }
        }
      }
    }
  };

  const pool = Math.min(payments.length, 2);
  const workerArr = new Array(pool).fill(null).map(() => worker());
  await Promise.all(workerArr);
  console.log({ successKeys, successLog, failedLog });
  return successKeys;
};

// processPayment2([
//   { id: 1, key: `payment- ${randomUUID()}`, amount: 100 },
//   { id: 2, key: `payment- ${randomUUID()}`, amount: 200 },
//   { id: 3, key: `payment- ${randomUUID()}`, amount: 300 },
// ])
//   .then((res) => {
//     console.log({ res });
//   })
//   .catch((err) => {
//     console.log({ err });
//   });

// app.use((err, req, res, next) => {
//   console.error("ALERT - Application Error:", err.message);

//   // Check for common database connection issues
//   if (err.code === "ECONNREFUSED" || err.code === "ETIMEDOUT") {
//     return res.status(500).json({
//       error: "Database temporary unavailable. Please try again later.",
//     });
//   }

//   // Fallback for other unexpected 500 errors
//   res.status(500).json({ error: "Internal Server Error" });
// });

// app.get("/users/:id", async (req, res, next) => {
//   const userId = req.params.id;
//   if (!userId) {
//     // if userID not found
//     return res
//       .status(400)
//       .json({ ok: false, message: "must include a user Id" });
//   }

//   // 1. Get the Authorization header from the request
//   const authHeader = req.headers["authorization"];

//   // 2. Parse out the token (The header looks like: "Bearer <token_string>")
//   // If the header doesn't exist, authHeader && authHeader.split(' ')[1] returns undefined
//   const token = authHeader && authHeader.split(" ")[1];

//   // If no token is provided, return a 401 Unauthorized error
//   if (!token) {
//     return res.status(401).json({ error: "Access denied. No token provided." });
//   }

//   try {
//     // combine query
//     const query = `SELECT u.id AS user_id, u.name, u.email, o.id AS order_id, o.total, o.created_at FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE u.id = $1`;
//     const values = [userId];
//     const rows = await db.query(query, values);

//     if (rows.length === 0) {
//       // if user does not exist
//       return res.status(200).json({ ok: true, message: "User does not exist" });
//     }

//     const user = {
//       id: rows[0].user_id,
//       name: rows[0].name,
//       orders: rows[0].order_id
//         ? rows.map((r) => ({ id: r.order_id, total: r.total }))
//         : [],
//     };

//     res.status(200).json({ ok: true, user: user });
//   } catch (error) {
//     next(error); //pass error to next middleware
//   }
// });

const sendEmail = async (req, res) => {
  const token = req.headers.authorization;
  const isAuth = authorized(token);
  if (!isAuth) {
    return res
      .status(403)
      .json({ ok: false, message: "Request is from an unauthorized user." });
  }
  let { to, subject, body } = req.body;
  if (!to || !subject || !body) {
    return res.status(400).json({
      ok: false,
      message: "Sender, subject and email content are required.",
    });
  }
  //validate
  const isEmailAddress = emailAddress(to);
  if (!isEmailAddress) {
    return res.status(400).json({
      ok: false,
      message: "Proper email address required",
    });
  }

  const sendto = to.trim();
  subject = subject.trim();
  body = body.trim();

  const date = Date.now();
  const emailId = `${sendto}-${subject}`;
  const status = "processing";
  const query =
    "INSERT INTO emails (emailId, date, sendto, subject, body, status)Values($1, $2, $3, $4, $5) ON CONFLICT (emailID) DO NOTHING RETURNING date, status";
  const values = [emailId, date, sendto, subject, body, status];
  try {
    const upload = await db.query(query, values);
    if (upload.rows[0].date !== date) {
      return res.status(400).json({
        ok: false,
        message: `Request already received, status ${upload.rows[0].status}`,
      });
    }
    if (upload.rows[0].date) {
      try {
        const thirdEmail = await fetch("http:thirdpartyeamil.com/send", {
          method: POST,
          content: "application/json",
          headers: { authorization: token },
          body: body,
        });
        if (thirdEmail.ok) {
          const updateStatus =
            "Update email SET status = $2 where emailId = $1";
          const updateValues = [emailId, "sent"];
          const confirmSent = await db.query(updateStatus, updateValues);
          if (confirmSent.ok) {
            return res.status(200).json({ ok: true, message: "email sent" });
          }
        }
      } catch (error) {
        try {
          const confirmSent = await db.query(updateStatus, updateValues);
          if (confirmSent.ok) {
            return res.status(200).json({ ok: true, message: "email sent" });
          }
        } catch (err) {
          return res.status(200).json({
            ok: true,
            message:
              "email sent, HOWEVER, database fail to update status to sent.",
          });
        }
      }
    }
  } catch (error) {
    if (error.response && error.response.status === 404) {
      resultArr[id] = {
        status: "failed",
        reason: "User not found (404)",
      };
    }
  }
};
const getUsers = async (req, res, next) => {
  const allowed = ["id", "username", "email", "created_at"];
  const requested = (req.query.columns || "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => allowed.includes(item));
  const columns =
    requested.length > 0 ? requested.join(", ") : allowed.join(", ");
  const cursorCreatedAt = req.query.cursorCreatedAt;
  const cursorId = req.query.cursorId;
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const nextBatch = cursorCreatedAt && cursorId ? true : false;

  const sql = nextBatch
    ? `Select ${columns} from users Where (created_at, id) < ($1, $2) Order by created_at DESC, id DESC LIMIT $3`
    : `Select ${columns} From users Order By created_at DESC, id DESC LIMIT $1`;
  const values = nextBatch ? [cursorCreatedAt, cursorId, limit] : [limit];
  try {
    const data = await db.query(sql, values);
    if (data) {
      res.json(data);
    }
  } catch (err) {
    next(err);
  }
};

// What's wrong with this endpoint?
// selects everything from users, might include hashed password and or unnessary data.
// 20 million rows could timeout Node.js and db,  Also would take up too much memory.

// Why does SELECT * matter?
// if there are many columns, or has columns with a lot of text it could slow down response, and memory

// Why does ORDER BY created_at DESC become expensive?
// because it has to sort.  However by indexing created_at, we will not need to sort.

// Design pagination. Compare:
// - OFFSET/LIMIT
// - cursor/keyset pagination

// What database indexes would you consider?
// Index created_at because it is the leading column

// What would you measure before deciding which index to create?

// The endpoint is receiving 1,000 requests/sec. What additional strategies could you use besides adding database indexes?
// the page for the initial request should be cached.
// 1. First Stop: Logger
// app.use((req, res, next) => {
//   console.log("1. Logging request...");
//   next(); // ➡️ Points to EXACTLY ONE function: the Auth Checker
// });

// // 2. Second Stop: Auth Checker
// app.use((req, res, next) => {
//   console.log("2. Checking authentication...");
//   if (req.userIsAuthenticated) {
//     next(); // ➡️ Points to EXACTLY ONE function: the Final Route
//   } else {
//     next(new Error("Auth failed")); // 🚨 Points to EXACTLY ONE function: the Error Handler
//   }
// });

// app.get("/dashboard", (req, res, next) => {
//   console.log("wrong use of next, should be next(error)");
//   next();
// });

// app.post("/dashboard", (req, res, next) => {
//   console.log("correct way to use next in a handler");
//   next(error);
// });
// app.use((err, req, res, next) => {
//   console.log("run middleware function");
// });

// Simulates checking if a user is premium from a local config object
const userConfig = { id: 101, plan: "free" };

function checkPremiumStatus(user) {
  if (userConfig.id === user.id) {
    return Promise.resolve(true);
  } else {
    return new Promise((resolve) => {
      // Simulate a quick database lookup
      setTimeout(() => {
        resolve(false);
      }, 100);
    });
  }
}

const saveData = (data) => {
  return new Promise((resolve, reject) => {
    // Step 3: Save the fetched data to a log file
    fs.writeFile("user_log.txt", JSON.stringify(data), (err) => {
      if (err) reject(err);
      console.log("File saved successfully!");
      resolve({ data: "File saved successfully!" }); //return object
    });
  });
};

// Main function to process the user data
async function processUser(user) {
  console.log(`Processing user: ${user.name}`);

  // Step 1: Check status
  const isPremium = await checkPremiumStatus(user);

  if (isPremium) {
    console.log("User is premium!");
  } else {
    console.log("User is basic.");
  }

  // Step 2: Fetch extra data if they are premium
  if (isPremium) {
    try {
      const response = await fetch(`https://example.com{user.id}`);
      const data = await response.json();

      let saved = await saveData(data);
      if (saved) {
        console.log("Process complete.");
        return "completed";
      }
    } catch (error) {
      console.error("Failed to fetch data:", error.message);
      return "error";
    }
  }
}

// Trigger the function
processUser({ id: 101, name: "Alice" })
  .then((res) => console.log("success"))
  .catch((err) => console.log("err"));

const transfer = async (req, res, next) => {
  try {
    const { fromAccount, toAccount, amount, idempotencykey } = req.body;
    if (
      !fromAccount ||
      !toAccount ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !idempotencykey
    ) {
      return res.status(400).json({
        ok: false,
        message: "must include fromAccount, toAccount and amount",
      });
    }

    if (fromAccount === toAccount) {
      return res.status(400).json({
        ok: false,
        message: "fromAccount and toAccounts must be different",
      });
    }

    //check key
    const queryKey =
      "Select status, date, fromAccount, toAccount, amount from idempotencyKey Where id = $1";
    const idKey = [idempotencykey];
    const findKey = await db.query(queryKey, idKey);
    if (findKey.rowCount === 0) {
      const addKey =
        "Insert into idempotencyKey (id, status, date, fromAccount, toAccount, amount) values($1, $2, $3, $4, $5, $6)";
      const idValues = [
        idempotencykey,
        "in-process",
        Date.now(),
        fromAccount,
        toAccount,
        amount,
      ];
      const findKey = await db.query(addKey, idValues);
    }
    let current = {};
    if (findKey.rowCount >= 0) {
      current[status] = findKey.rows[1].status;
    }

    if (status === "completed" || status === "in-process") {
      return res.status(200).json({
        ok: true,
        message: `transcation status ${status} at ${idempotencyObj[idempotencykey]["date"]}`,
      });
    } else if (status === "unsuccessful") {
      idempotencyObj[idempotencykey] = {
        status: "in-process",
        date: Date.now(),
      };
    }

    const existsToAccount = "Select id from accounts Where id = $1";
    const valueTo = [toAccount];
    const accountExists = await db.query(existsToAccount, valueTo);
    if (accountExists.rowCount === 0) {
      idempotencyObj[idempotencykey] = {
        status: "unsuccessful",
        date: Date.now(),
      };
      return res
        .status(400)
        .json({ ok: false, message: "toAccount does not exist" });
    }

    const query =
      "WITH moved AS(Update accounts Set balance = balance - $3 Where id = $1 and balance >= $3 Returning id) Update accounts Set balance = balance + $3 Where id = $2 And Exists (Select 1 from moved)";
    const values = [fromAccount, toAccount, amount];
    const result = await db.query(query, values);
    if (result.rowCount === 0) {
      return res.status(400).json({ ok: false, message: "insufficient funds" });
    }
    idempotencyObj[idempotencykey] = { status: "completed", date: Date.now() };
    res.status(200).json({ ok: true, success: true });
  } catch (err) {
    idempotencyObj[idempotencykey] = {
      status: "unsuccessful",
      date: Date.now(),
    };
    next(err);
  }
};

transfer("AccountA", "AccountB", 100, "00203023lkas")
  .then((res) => res)
  .catch((err) => console.log(err));

//  1. Identify all the problems with this implementation.
// if it fails there is not a retry or the funds are not added back into the account of the
// from account.  We don't have anything to garantee success or fix failures.
//  2. How would you use a database transaction to fix the partial-update problem?

// 3. Is a transaction alone enough to prevent two simultaneous requests from spending the same money?
// not in the original, but in the update it will lock the from account until the transacation is complete

export async function retry(task, attempts, delayMs) {
  let error;
  for (let i = 0; i < attempts; i++) {
    try {
      const value = await task();
      return { ok: true, value };
    } catch (err) {
      error = err;
      if (i < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  return { ok: false, error };
}
import jwt from "jsonwebtoken";
const cache = new Map();
const requestHistory = [];

app.get("/products/:id", async (req, res, next) => {
  // ensure productID and userAgent included in request
  const productId = req.params.id;

  if (!productId) {
    return res.status(400).json({ ok: false, message: "missing product id" });
  }
  // verify userAgent
  const JWT_SECRET = process.env.JWT_SECRET;
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(400).json({ ok: false, message: "no token found" });
  }
  try {
    const verifiedUser = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token." });
  }

  try {
    // check cache
    if (cache.productId) {
      return res.status(200).json({ ok: true, product: cache.productId });
    }
    // if not in cache, request
    const product = await db.products.findById(productId);
    // if found, confirm within size limit, set time to live
    const cacheSetter = validateCache(product, Date.now());
    if (cacheSetter) cache.set(productId, product);
    // record request history in db
    const recordReq = await db.request.saveData({
      productId,
      timestamp: Date.now(),
      userAgent: userAgent,
    });

    return res.status(200).json(product);
  } catch (err) {
    next(err);
  }
});

app.get("/reports/:id/download", async (req, res, next) => {
  const batchsize = 1000;
  let id = 0;
  let hasmore = true;

  while (hasmore) {
    try {
      const sql =
        "Select id, name, amount from reports Where id > $1 Order by id ASC limit $2";
      const values = [id, batchsize];
      const data = await db.query(sql, values);

      if (data.rowCount === 0) {
        hasmore = false;
        break; //exit while loop
      }

      id = data.rows[data.rowCount - 1]["id"];

      const csv = data.rows
        .map((row) => {
          return `${row.id},${row.name},${row.amount}`;
        })
        .join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.send(csv);
    } catch (err) {
      next(err);
    }
  }
});

async function multipleTry() {
  try {
    const res = await oneFun();
    res.status(200).json({ message: "completed", data: res });
  } catch (err) {
    res.status(500).json({ message: err });
  }

  try {
    const res = await twoFun();
    res.status(200).json({ message: "completed two", data: two });
  } catch (err) {
    res.status(500).json({ message: err });
  }
}

async function oneTry() {
  try {
    const res = await oneFun();
    const two = await twoFun();

    res
      .status(200)
      .json({ message: "completed one and two", data: { one: res, two: two } });
  } catch (err) {
    res.status(500).json({ message: err });
  }
}

app.get("/user", (req, res) => {
  const controller = new AbortController();

  // 🟢 SAFE: If controller.abort() is called, this listener is instantly destroyed
  globalBus.on(
    "user-updated",
    () => {
      console.log("Triggered!");
    },
    { signal: controller.signal },
  );

  // If the user cancels or disconnects, trigger the abort controller
  req.on("close", () => {
    controller.abort();
  });

  res.send("Done");
});

const fs = require("fs");
const db = require("./db-connection");

// Express route handler to fetch user profile and logs
exports.getUserDashboard = async (req, res) => {
  try {
    const userId = req.query.id;
    if (!userId) {
      return res.status(400).json({ message: "must include user id" });
    }

    // 1. Fetch user data from database
    const sql = `SELECT * FROM users WHERE id = $1`;
    const values = [userId];
    const result = await db.query(sql, values);
    const user = result.rows[0]


    if (!user) {
      return res.status(404).send("User not found");
    }

    // 2. Read localized system welcome message synchronously
    // Assume file path depends on user language preference
    const lang = req.query.lang || "en";
    const welcomeMessage = fs.readFileSync(`./messages/${lang}.txt`, "utf8");

    const logActivity = (userId) => {
      return new Promise((resolve, reject) => {
       fs.writeFile(
          "./logs/activity.log",
          `User ${userId} accessed dashboard\n`,
          (err) => {
            if (err) {
              console.log("Failed to write log")
            }
          },
        );
      });
    };

    // 3. Log activity asynchronously using older callback pattern
    const log = await logActivity(userId);
    

    // 4. Send response back to the client
    res.status(200).json({
      status: "success",
      data: { user, welcomeMessage },
    });
  } catch (error) {
    // Global catch block
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};
