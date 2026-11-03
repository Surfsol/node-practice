import { readJson, send } from "./http.js";
import * as store from "./store.js";

export async function getTasks(res, url) {
  const status = url.searchParams.get("status");
  console.log({ status });
  const tasksDb = await store.listTasks();
  const tasks = [...tasksDb];

  if (status != null) {
    console.log("in status777");
    if (status === "open" || status === "done") {
      for (let i = tasks.length - 1; i >= 0; i -= 1) {
        if (tasks[i].status !== status) tasks.splice(i, 1);
      }
    } else {
      return send(res, 400, { error: "invalid status" });
    }
  }
  tasks.sort((a, b) => a.id - b.id);
  //console.log('after sort', {tasks})
  send(res, 200, { tasks });
}

export async function getTask(res, id) {
  let numId = Number(id);
  if (numId <= 0 || id[0] === "0") {
    return send(res, 400, { error: "invalid id" });
  }
  const task = await store.getTask(numId);
  if (!task) return send(res, 404, { error: "task not found" });
  send(res, 200, { task });
}

export async function createTask(req, res) {
  try {
    const body = await readJson(req);
    if (body && typeof body === "object" && !Array.isArray(body)) {
      let title;
      if (body.title) {
        if (typeof body.title !== "string") {
          title = "";
        } else {
          title = body.title ? body.title.trim() : "";
        }
      }
      console.log({ title, body });
      if (
        !title ||
        title === "" ||
        title.length > 80 ||
        typeof title != "string"
      ) {
        return send(res, 400, { error: "invalid title" });
      }
      let assignee;
      if (body.assignee) {
        if (typeof body.assignee != "string") {
          assignee = "reject";
        } else {
          assignee = body.assignee ? body.assignee.trim() : null;
          if (assignee.length > 40) assignee = "reject";
        }
      }
      if (assignee === "reject") {
        return send(res, 400, { error: "invalid assignee" });
      }
      console.log({ assignee, title });
      let task;
      if (assignee) {
        task = await store.createTask({
          title: title,
          assignee: assignee,
          status: body.status || "open",
        });
      } else {
        task = await store.createTask({
          title: title,
          assignee: null,
          status: "open",
        });
      }
      res.setHeader("location", `/tasks/${task.id}`);
      send(res, 201, { task });
    } else {
      send(res, 400, { error: "invalid body" });
    }
  } catch (err) {
    return send(res, 400, { error: "invalid json" });
  }
}

export async function patchTask(req, res, id) {
  let body;
  let allowed = {};
  const fields = {
    title: ["string"],
    status: ["open", "done"],
    assignee: ["string", null],
  };
  try {
    body = await readJson(req);
    console.log('stringifyyyy',JSON.stringify(body))
    if(JSON.stringify(body)[0] != '{'){
      return send(res, 400, { error: "invalid body" })
    }
    // if (Object.keys(body).length === 0){
    //   return send(res, 404, { error: "task not found" })
    // }
    if(JSON.stringify(body) === '{}'){
      return send(res, 400, { error: "nothing to update" })
    }
    // if(!Object.keys(fields).includes(Object.keys(body))){
    //   return send(res, 400, { error: "nothing to update" })
    // }
    //console.log('JSON.stringify(body)[0]llll', JSON.stringify(body)[0]['allowed'] )
    
    // if (JSON.stringify(body)[0]['allowed'] == undefined){
    //   isNull = true
    // }
    let isNullAssignee 
    console.log('asssignnee 1', {body})
    if(Object.keys(body).includes('assignee')){
      if (body["assignee"] === null){
        isNullAssignee = true
      } 
      console.log('inside null assignee', {isNullAssignee})
    } 
    console.log('asssignnee 2', isNullAssignee)
    if (body["assignee"] || isNullAssignee) {
      console.log("innnntrim", typeof body["assignee"] );
      const type = typeof body["assignee"] || typeof body["Updated"]
      
      if (type === 'number'){
        return send(res, 400,  { error: "invalid assignee" })
      }
      
      let trimmed 
      if (isNullAssignee){
        body["assignee"] = null
      }
      if(body["assignee"]){
        trimmed = body["assignee"].trim()
        console.log('assignee', {trimmed})
        if (trimmed === ""){
          trimmed = null;
          isNullAssignee = true
        } 
        body["assignee"] = trimmed;
      } 
      if (body["Updated"]){
        trimmed = body["Updated"].trim()
        if (trimmed === "") trimmed = null;
        body["Updated"] = trimmed;
      }
    }
    
    console.log({fields})
    Object.entries(body).map((item) => {
      console.log({item})
      if (fields[item[0]] && item[0] === "status") {
        if (fields["status"].includes(item[1])) {
          allowed[item[0]] = item[1];
        } else {
          return send(res, 400, { error: "invalid status" })
        }
      } else if (fields[item[0]] && fields[item[0]].includes(typeof item[1])) {
        let trimmed = item[1].trim()
        if (trimmed === ''){
          return send(res, 400,  { error: "invalid title" })
        }
        allowed[item[0]] = trimmed;
      }
      // title
      if(item[0] == "title"){
        let trimmed = item[1].trim()
        allowed[item[0]] = trimmed
      }
    });
    console.log({ allowed, isNullAssignee });
    if(isNullAssignee){
      allowed['assignee'] = null
    } 
    if (Object.keys(allowed).length === 0 && !isNull) {
      return send(res, 200, { error: "nothing to update" });
    }
    console.log("yyyyyyyyy", { allowed, body });
  } catch (err) {
    return send(res, 400, { error: "invalid json" });
  }
  try {
    const existing = await store.getTask(Number(id));
    console.log({ existing });
    console.log({ allowed });
    if (!existing) return send(res, 404, { error: "task not found" });
    const updatedTask = { ...existing, ...allowed };
    const task = await store.updateTask(Number(id), updatedTask);
    console.log({ task });
    send(res, 200, { task });
  } catch (err) {
    return send(res, 500, { error: "invalid json" });
  }
}

export async function removeTask(res, id) {
  await store.deleteTask(Number(id));
  send(res, 200, { ok: true });
}
