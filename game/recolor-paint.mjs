// One-off: swap the map colours for MS Paint swatches. Originals go to color-backup/.
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  existsSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync, deflateSync, crc32 } from "node:zlib";

const root = dirname(fileURLToPath(import.meta.url));
const map = {
  "2088cc": "00a2e8",
  287040: "22b14c",
  "50ae46": "b5e61d",
  a4df56: "efe4b0",
  ffda42: "fff200",
  ff922b: "ff7f27",
  965738: "b97a57",
  aaaabb: "c3c3c3",
  ffffff: "ffffff",
  "101e30": "000000",
  "85d452": "b5e61d",
  "20834b": "22b14c",
  e5bf78: "efe4b0",
  be8260: "b97a57",
  "77bf40": "b5e61d",
  a69bb8: "7092be",
};
const chunk = (name, data) => {
  const b = Buffer.alloc(data.length + 12);
  b.writeUInt32BE(data.length);
  b.write(name, 4);
  data.copy(b, 8);
  b.writeUInt32BE(crc32(b.subarray(4, -4)), b.length - 4);
  return b;
};
function recolor(file) {
  const src = readFileSync(file),
    idat = [];
  let head;
  for (let p = 8; p < src.length; p += src.readUInt32BE(p) + 12) {
    const type = src.toString("ascii", p + 4, p + 8),
      data = src.subarray(p + 8, p + 8 + src.readUInt32BE(p));
    if (type === "IHDR") head = data;
    if (type === "IDAT") idat.push(data);
  }
  const w = head.readUInt32BE(0),
    h = head.readUInt32BE(4),
    kind = head[9];
  if (head[8] !== 8 || (kind !== 2 && kind !== 6) || head[12])
    throw Error("Unsupported PNG: " + file);
  const bpp = kind === 6 ? 4 : 3,
    line = w * bpp;
  const raw = inflateSync(Buffer.concat(idat)),
    px = Buffer.alloc(line * h);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (line + 1)];
    for (let x = 0; x < line; x++) {
      const i = y * line + x;
      const a = x >= bpp ? px[i - bpp] : 0,
        b = y ? px[i - line] : 0,
        c = x >= bpp && y ? px[i - line - bpp] : 0;
      const q = a + b - c,
        pa = Math.abs(q - a),
        pb = Math.abs(q - b),
        pc = Math.abs(q - c);
      const add = [
        0,
        a,
        b,
        (a + b) >> 1,
        pa <= pb && pa <= pc ? a : pb <= pc ? b : c,
      ][filter];
      px[i] = raw[y * (line + 1) + 1 + x] + add;
    }
  }
  const rows = Buffer.alloc((line + 1) * h);
  for (let i = 0; i < px.length; i += bpp) {
    const next = map[px.toString("hex", i, i + 3)];
    if (!next)
      throw Error(
        "Unexpected colour " + px.toString("hex", i, i + 3) + " in " + file,
      );
    px.write(next, i, "hex");
  }
  for (let y = 0; y < h; y++)
    px.copy(rows, y * (line + 1) + 1, y * line, (y + 1) * line);
  return Buffer.concat([
    src.subarray(0, 8),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const images = ["public/heightmap.png"];
for (const n of [1, 2, 3])
  for (const l of ["terrain", "foliage", "ground-cover"])
    images.push(`public/worlds/world-${n}/${l}.png`);
const code = ["src/heightmap.ts", "src/world.ts", "world-files.mjs"];
const backup = join(root, "color-backup");
if (existsSync(backup))
  throw Error("color-backup already exists, so this has already run.");

// Convert everything in memory first, so a bad file stops the run before anything changes.
const out = [
  ...images.map((f) => [f, recolor(join(root, f))]),
  ...code.map((f) => [
    f,
    readFileSync(join(root, f), "utf8").replace(
      /(0x|#)([0-9a-f]{6})/g,
      (all, pre, hex) => pre + (map[hex] ?? hex),
    ),
  ]),
];
for (const [f, data] of out) {
  mkdirSync(dirname(join(backup, f)), { recursive: true });
  copyFileSync(join(root, f), join(backup, f));
  for (let tries = 1; ; tries++) {
    // Windows can briefly lock a file that another program is reading.
    try {
      writeFileSync(join(root, f), data);
      break;
    } catch (error) {
      if (tries === 20) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
    }
  }
}
console.log(
  "Recoloured " +
    images.length +
    " images and " +
    code.length +
    " source files.",
);
