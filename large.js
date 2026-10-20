/**
 * Stream a large file to the client.
 *
 * Do not read the whole file with fs.readFile or Buffer.concat. That holds
 * the file in memory twice (disk buffer + response body) and will fail on
 * multi-gigabyte downloads. createReadStream reads a small window and
 * pauses when the socket is full, so memory stays flat.
 *
 * Range support lets a client resume after a dropped connection. The
 * browser (or curl -C -) sends `Range: bytes=<start>-` and we answer 206
 * with only that slice.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";

const PORT = Number(process.env.PORT) || 3003;
const FILES_DIR = path.resolve("files");

function sendError(res, status, message) {
  res.writeHead(status, { "content-type": "text/plain; charset=utf-8" });
  res.end(message);
}

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match) return null;

  const start = match[1] === "" ? null : Number(match[1]);
  const end = match[2] === "" ? null : Number(match[2]);

  if (start === null && end === null) return null;
  if ((start !== null && !Number.isInteger(start)) || (end !== null && !Number.isInteger(end))) {
    return null;
  }

  // `bytes=-500` means the last 500 bytes.
  if (start === null) {
    const length = end;
    if (length <= 0) return null;
    return { start: Math.max(0, size - length), end: size - 1 };
  }

  const last = end === null ? size - 1 : end;
  if (start < 0 || start >= size || last < start) return null;
  return { start, end: Math.min(last, size - 1) };
}

async function sendFile(req, res, filePath) {
  let stat;
  try {
    stat = await fs.promises.stat(filePath);  
  } catch {
    sendError(res, 404, "not found\n");
    return;
  }

  if (!stat.isFile()) {
    sendError(res, 404, "not found\n");
    return;
  }

  const size = stat.size;  // find size of entire file
  const filename = path.basename(filePath);   
  const range = req.headers.range;

  const headers = {
    "content-type": "application/octet-stream",
    "content-disposition": `attachment; filename="${filename}"`,
    "accept-ranges": "bytes",
  };

  let start = 0;
  let end = size - 1;

  if (range) {
    const parsed = parseRange(range, size);
    if (!parsed) {
      res.writeHead(416, { "content-range": `bytes */${size}` });
      res.end();
      return;
    }
    start = parsed.start;
    end = parsed.end;
    headers["content-range"] = `bytes ${start}-${end}/${size}`;
    headers["content-length"] = end - start + 1;
    res.writeHead(206, headers);
  } else {
    headers["content-length"] = size;
    res.writeHead(200, headers);
  }

  // highWaterMark is the in-memory window. 64 KiB is plenty for a download.
  const stream = fs.createReadStream(filePath, { start, end, highWaterMark: 64 * 1024 });

  // Stop reading the disk if the client hangs up mid-download.
  res.on("close", () => {
    stream.destroy();
  });

  try {
    await pipeline(stream, res);
  } catch (err) {
    // ECONNRESET / ERR_STREAM_PREMATURE_CLOSE means the client left. The
    // file is fine; there is nothing left to send.
    if (err.code === "ERR_STREAM_PREMATURE_CLOSE" || err.code === "ECONNRESET") return;
    if (!res.headersSent) sendError(res, 500, "download failed\n");
    else res.destroy(err);
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method !== "GET" || !url.pathname.startsWith("/files/")) {
    sendError(res, 404, "not found\n");
    return;
  }

  const name = path.basename(decodeURIComponent(url.pathname.slice("/files/".length)));
  if (!name || name === "." || name === "..") {
    sendError(res, 400, "bad path\n");
    return;
  }

  sendFile(req, res, path.join(FILES_DIR, name));
});

server.listen(PORT, () => {
  console.log(`serving ${FILES_DIR} on http://localhost:${PORT}/files/<name>`);
});




