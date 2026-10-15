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
    if (split.length === 1){
      return `/${split[0]}`;
    } 
    if (split.length === 2) {
      console.log("in length 2", split[1]);
      let num = Number(split[1].trim());
      let tks = split[0]
      const hasInvalid=(num)=>{ // seems not working 
        return /[^0-9]/.test(String(num))
      }
      let inv = hasInvalid()
      console.log({inv, num}, typeof num)
      if( !Number.isInteger(num) || hasInvalid()){
        return '400'
      }
      if(tks !== "tasks"){
        return 'fail'
      } else {
        return `/tasks/:id`;
      }
    }
    if (split.length !== 1 || split.length !== 2) {
      return "fail";
    }
  };
  let resPath = findPath(pathname);
  console.log({resPath, method})
  try {
    if (resPath === '400'){
      console.log('in 400')
      return send(res, 400, {"error": "invalid id" })
    }
    if (!allowedPaths[resPath]) {
      return send(res, 404, { "error": "not found"  }) 
    }

    if(allowedPaths[resPath] && !allowedPaths[resPath].includes(method)){
      return send(res, 405, { error: "method not allowed" }) 
    }

    if (pathname === "/health") {
      const ok = await checkHealth();
      console.log({ok})
      return send(res, 200, { ok });
    }

    if (pathname === "/tasks") {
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
    return send(res, 500, {error: error})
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
