// Reverse the lines of a file, byte for byte.
// Grader mode: no argument -> read the only /input/<id>.in, write /output/<id>.out.
// Brief mode: first argument is the input path, result goes to stdout.
// Only LF (0x0a) ends a line; every other byte is content and is preserved.
const fs = require("node:fs");
const path = require("node:path");

function reversed(buf) {
  const n = buf.length;
  if (n === 0) return buf;
  // Line-start offsets. A trailing LF ends the last line and starts no new one.
  const starts = [0];
  let i = buf.indexOf(0x0a, 0);
  while (i !== -1) {
    if (i + 1 < n) starts.push(i + 1);
    i = buf.indexOf(0x0a, i + 1);
  }
  const endsWithLf = buf[n - 1] === 0x0a;
  const out = Buffer.allocUnsafe(endsWithLf ? n : n + 1);
  let pos = 0;
  const lines = starts.length;
  for (let k = lines - 1; k >= 0; k--) {
    const s = starts[k];
    const e = k + 1 < lines ? starts[k + 1] : n; // includes its LF if present
    buf.copy(out, pos, s, e);
    pos += e - s;
    if (e === n && !endsWithLf) out[pos++] = 0x0a; // last line gains its LF
  }
  return out;
}

const arg = process.argv[2];
if (arg) {
  process.stdout.write(reversed(fs.readFileSync(arg)));
} else {
  const name = fs.readdirSync("/input").find((f) => f.endsWith(".in"));
  const id = name.slice(0, -3);
  const data = fs.readFileSync(path.join("/input", name));
  fs.writeFileSync(path.join("/output", id + ".out"), reversed(data));
}
