import {readFile} from "fs/promises";
const logsPath = new URL("../logs.log", import.meta.url);

export function logs(req, res) {
  const getLogs = async () => {
    try {
      const logs = await readFile(logsPath, "utf-8");
      res.json({ ok: true, data: logs });
    } catch (error) {
      res.json({ ok: false, message: error.message });
    }
  };
  getLogs();
}
