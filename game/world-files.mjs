import { deflateSync, crc32 } from "node:zlib";
import {
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export const layers = ["terrain", "foliage", "ground-cover"];
const palette = [
  [
    0x00a2e8, 0x22b14c, 0xb5e61d, 0xefe4b0, 0xfff200, 0xff7f27, 0xb97a57,
    0xc3c3c3, 0xffffff,
  ],
  [0x000000, 0xb5e61d, 0x22b14c],
  [0x000000, 0xefe4b0, 0xb97a57, 0xb5e61d, 0x7092be],
];
function chunk(name, data) {
  const b = Buffer.alloc(data.length + 12);
  b.writeUInt32BE(data.length);
  b.write(name, 4);
  data.copy(b, 8);
  b.writeUInt32BE(crc32(b.subarray(4, -4)), b.length - 4);
  return b;
}
// Encode validated palette indices, never arbitrary uploaded bytes.
export function encode(values, layer) {
  if (!Array.isArray(values) || values.length !== 4225)
    throw Error("Invalid size");
  const rows = Buffer.alloc(65 * 196);
  values.forEach((v, i) => {
    if (!Number.isInteger(v) || palette[layer][v] === undefined)
      throw Error("Invalid level");
    rows.writeUIntBE(palette[layer][v], 1 + 3 * i + Math.floor(i / 65), 3);
  });
  const header = Buffer.alloc(13);
  header.writeUInt32BE(65, 0);
  header.writeUInt32BE(65, 4);
  header[8] = 8;
  header[9] = 2;
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
function commit(dir, files) {
  const paths = layers.map((n) => join(dir, n + ".png"));
  const old = paths.map((p) => readFileSync(p));
  const tmp = paths.map((p) => p + "." + randomUUID() + ".tmp");
  let done = 0;
  try {
    files.forEach((data, i) => writeFileSync(tmp[i], data, { flag: "wx" }));
    for (; done < 3; done++) renameSync(tmp[done], paths[done]);
  } catch (error) {
    for (let i = 0; i < done; i++) writeFileSync(paths[i], old[i]);
    throw error;
  } finally {
    for (const p of tmp) if (existsSync(p)) unlinkSync(p);
  }
}
export function install(server) {
  const root = join(server.config.publicDir, "worlds");
  server.middlewares.use(async (req, res, next) => {
    const asset =
      /^\/worlds\/world-([123])\/(terrain|foliage|ground-cover)\.png$/.exec(
        req.url,
      );
    if (asset && req.method === "GET") {
      const file = join(root, "world-" + asset[1], asset[2] + ".png");
      if (!existsSync(file)) {
        res.statusCode = 404;
        res.end();
        return;
      }
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Type", "image/png");
      res.end(readFileSync(file));
      return;
    }
    const match = /^\/api\/worlds\/([123])$/.exec(req.url);
    if (!match) return next();
    const end = (code, text) => {
      res.statusCode = code;
      res.end(text);
    };
    const host = req.headers.host;
    if (
      req.method !== "POST" ||
      !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress,
      ) ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
      req.headers.origin !== "http://" + host ||
      req.headers["content-type"] !== "application/json"
    )
      return end(403, "Local editor only");
    let files;
    try {
      let raw = "";
      for await (const part of req) {
        raw += part;
        if (raw.length > 40000) return end(413, "Too large");
      }
      const data = JSON.parse(raw);
      if (!Array.isArray(data) || data.length !== 3)
        return end(400, "Expected three layers");
      files = data.map(encode);
    } catch {
      return end(400, "Invalid map");
    }
    try {
      commit(join(root, "world-" + match[1]), files);
      res.setHeader("Content-Type", "application/json");
      end(200, '{"saved":true}');
    } catch (error) {
      end(
        500,
        "Could not write World " +
          match[1] +
          ": " +
          (error.code || error.message),
      );
    }
  });
}
