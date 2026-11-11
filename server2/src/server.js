import http from "node:http";
import { send } from "./http.js";
import {
  createTask,
  getTask,
  getTasks,
  patchTask,
  removeTask,
} from "./tasks.js";

async function checkHealth() {
  console.log("in set health");
  return new Promise((resolve) => {
    setImmediate(() => resolve(true));
  });
}

async function handle(req, res, url) {
  const { pathname } = url;
  const allowedPaths = {
    "/health": ["GET"],
    "/tasks": ["POST", "GET"],
    "/tasks/:id": ["PATCH", "GET", "DELETE"],
  };
  const method = req.method;
  const findPath = (pathname) => {
    let split = pathname.split("/").filter((item) => item != "");
    console.log({ split });
    if (split.length === 1) {
      return `/${split[0]}`;
    }
    if (split.length === 2) {
      console.log("in length 2", split[1]);
      let num = Number(split[1]);
      console.log({ num });
      let tks = split[0];
      const hasInvalid = (num) => {
        // seems not working
        console.log({ num }, typeof num);
        return /[^0-9]/.test(String(num));
      };
      let inv;
      if (num) {
        inv = hasInvalid(num);
        console.log({ inv, num }, typeof num);
        if (!Number.isInteger(num) || inv) {
          return "400";
        }
      }

      if (tks !== "tasks") {
        return "fail";
      } else {
        return `/tasks/:id`;
      }
    }
    if (split.length !== 1 || split.length !== 2) {
      return "fail";
    }
  };
  let resPath = findPath(pathname);
  console.log({ resPath });
  try {
    if (resPath === "400") {
      console.log("in 400", { resPath, method });
      return send(res, 400, { error: "invalid id" });
    }
    if (!allowedPaths[resPath]) {
      console.log("in 404", { resPath, method });
      return send(res, 404, { error: "not found" });
    }

    if (allowedPaths[resPath] && !allowedPaths[resPath].includes(method)) {
      console.log("in 405", { resPath, method });
      return send(res, 405, { error: "method not allowed" });
    }

    if (pathname === "/health") {
      const ok = await checkHealth();
      console.log({ ok });
      return send(res, 200, { ok });
    }
    console.log({ pathname });
    if (pathname === "/tasks") {
      console.log({ pathname });
      if (req.method === "GET") return getTasks(res, url);
      if (req.method === "POST") return createTask(req, res);
    }

    const match = pathname.match(/^\/tasks\/([^/]+)$/);
    if (match) {
      const id = match[1];
      if (req.method === "GET") return getTask(res, id);
      if (req.method === "PATCH") return patchTask(req, res, id);
      if (req.method === "DELETE") return removeTask(res, id);
    }

    return send(res, 404, { error: "not found" });
  } catch (error) {
    return send(res, 500, { error: error });
  }
}

export function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    handle(req, res, url).catch(() => {
      if (!res.headersSent) send(res, 500, { error: "internal error" });
    });
  });
}
