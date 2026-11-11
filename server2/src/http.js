export function send(res, status, body) {
  let payload 
  if (body){
    payload = JSON.stringify(body);
    //console.log('send', {payload}, status)
    res.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
    });
    res.end(payload);
  }
}

export function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      console.log({chunks})
      const raw = Buffer.concat(chunks).toString("utf8");
      console.log({raw})
      if (raw.trim() === "") {
        reject(Object.assign(new Error("invalid json"), { code: "INVALID_JSON" }));
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error("invalid json"), { code: "INVALID_JSON" }));
      }
    });
    req.on("error", () => {
      reject(Object.assign(new Error("invalid json"), { code: "INVALID_JSON" }));
    });
  });
}
