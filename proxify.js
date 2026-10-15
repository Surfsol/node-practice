/**
 * Practice shapes for a Node.js screening:
 *   1. fetch a JSON API
 *   2. a Transform stream that uppercases letters only
 *   3. a Proxy that checks types from the key name
 *
 * Run: node proxify.js
 */
import { Transform } from "node:stream";
import { StringDecoder } from "node:string_decoder";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

// --- 1. fetch ---------------------------------------------------------------
// Node 18+ has global fetch. axios is the same idea: await the body, check
// the status, then return the parsed JSON. Do not assume every 200 is JSON.

export async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`request failed: ${res.status}`);
  }
  return res.json();
}

// --- 2. Transform stream ----------------------------------------------------
// Uppercase A-Z / a-z. Leave digits, spaces, and punctuation as they are.
// StringDecoder keeps a UTF-8 character that was split across two chunks
// until the rest of it arrives, so you never uppercase a broken byte.

function uppercaseLetters(text) {
  let out = "";
  for (const ch of text) {
    out += /[A-Za-z]/.test(ch) ? ch.toUpperCase() : ch;
  }
  return out;
}


export function upperAlphaStream() {
  const decoder = new StringDecoder("utf8");  // turns bytes into text
  return new Transform({
    // chuck is the piece of text,  ecoding the way it is encoded, callback to tell Node chuch is finished
    transform(chunk, _encoding, callback) {  
      callback(null, uppercaseLetters(decoder.write(chunk)));
    },
    flush(callback) {
      callback(null, uppercaseLetters(decoder.end()));
    },
  });
}


function upperAlph(){
  const decoder = new StringDecoder("utf-8")
  return new Transform({
    transform(chunk, encoding, callback ){
      callback(null, uppercaseLetters(decoder.write(chunk)))
    },
    flush(callback){
      callback(null, uppercaseLetters(decoder.end()))
    }
  })
}

// --- 3. Proxy ---------------------------------------------------------------
// The suffix on the key is the rule:
//   age_int      must be an integer
//   username_str must be a string
// get and set both refuse a value of the wrong type.

function expectedType(key) {
  if (key.endsWith("_int")) return "int";
  if (key.endsWith("_str")) return "str";
  return null;
}

function matches(key, value) {
  const kind = expectedType(String(key));
  if (kind === "int") return Number.isInteger(value);
  if (kind === "str") return typeof value === "string";
  return true;
}

export function typedObject(initial = {}) {
  for (const key of Object.keys(initial)) {
    if (!matches(key, initial[key])) {
      throw new TypeError(`${key} has the wrong type`);
    }
  }

  return new Proxy(initial, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof prop === "string" && prop in target && !matches(prop, value)) {
        throw new TypeError(`${prop} has the wrong type`);
      }
      return value;
    },
    set(target, prop, value, receiver) {
      if (typeof prop === "string" && !matches(prop, value)) {
        throw new TypeError(`${prop} has the wrong type`);
      }
      return Reflect.set(target, prop, value, receiver);
    },
  });
}

// --- local checks (no network) ----------------------------------------------

const user = typedObject({ age_int: 6, username_str: "ada" });
console.log(user.age_int, user.username_str);

try {
  user.username_str = 9;
} catch (err) {
  console.log("rejected:", err.message);
}

const chunks = [];
// pipeline connects these stages left to right and returns a promise
// that settles when the last stage finishes.
//   1. Readable.from emits two chunks: "Hello, " then "world 123!"
//   2. upperAlphaStream uppercases the letters in each chunk
//   3. collect receives the uppercased chunks and stores them
await pipeline(
  Readable.from(["Hello, ", "world 123!"]),
  upperAlphaStream(),
  async function collect(source) {
    for await (const chunk of source) chunks.push(chunk.toString());
  },
);
// chunks is ["HELLO, ", "WORLD 123!"], so join prints "HELLO, WORLD 123!"
console.log(chunks.join(""));

let chuncks = []
await pipeline(
  Readable.from[array],
  transform(),
  // push chucks in an array toString()
  async function collect(source){
    for await (const item of source) chunks.push(chunk.toString())
  }
)

const { Readable } = require("node:stream");

async function classify(readable) {
  const seen = new Set();
  const received = [];
  const duplicate = [];

  for await (const chunk of readable) {
    const value = chunk.toString();
    if (seen.has(value)) duplicate.push(value);
    else {
      seen.add(value);
      received.push(value);
    }
  }

  return { received, duplicate };
}



