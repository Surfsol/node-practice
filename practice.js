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
  console.log({ workers });

  await Promise.all(workers);

  return results;
}

// runTasks(tasks, 2).then((finalResults) => {
//   console.log("Done running everything:", finalResults);
// });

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

saveManyUsers(list, 3)
  .then((res) => console.log({ res }))
  .catch((err) => console.log({ err }));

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
          resolve(payment);
          successKeys[idkey] = { payment: payment, date: Date.now() };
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

processPayment2([
  { id: 1, key: `payment- ${randomUUID()}`, amount: 100 },
  { id: 2, key: `payment- ${randomUUID()}`, amount: 200 },
  { id: 3, key: `payment- ${randomUUID()}`, amount: 300 },
])
  .then((res) => {
    console.log({ res });
  })
  .catch((err) => {
    console.log({ err });
  });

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
  if ((!to || !subject || !body)) {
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
  const emailId = `${sendto}-${subject}`
  const status = "processing";
  const query =
    "INSERT INTO emails (emailId, date, sendto, subject, body, status)Values($1, $2, $3, $4, $5) ON CONFLICT (emailID) DO NOTHING RETURNING date, status";
  const values = [emailId, date, sendto, subject, body, status];
  try {
    const upload = await db.query(query, values);
    if(upload.rows[0].date !== date){
      return res.status(400).json({ok: false, message: `Request already received, status ${upload.rows[0].status}`})
    }
    if (upload.rows[0].date) { 
      try {
        const thirdEmail = await fetch("http:thirdpartyeamil.com/send", {
          method: POST, 
          content: "application/json",
          headers: {authorization: token},
          body: body,  
        }); 
        if(thirdEmail.ok){
          const updateStatus = "Update email SET status = $2 where emailId = $1"
          const updateValues = [emailId, "sent"]
          const confirmSent = await db.query(updateStatus, updateValues)
          if (confirmSent.ok){
            return res.status(200).json({ok:true, message:"email sent"})
          }
        }
      } catch (error) {
        try{
          const confirmSent = await db.query(updateStatus, updateValues)
          if (confirmSent.ok){
            return res.status(200).json({ok:true, message:"email sent"})
          }
        } catch(err){
          return res.status(200).json({ok:true, message:"email sent, HOWEVER, database fail to update status to sent."})
        }
      }
    }
  } catch (error) {
    if (error.response && error.response.status === 404) {
      resultArr[id] = {
        status: "failed",
        reason: "User not found (404)"
      };
    }
  }
};
