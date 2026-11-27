// Writes a single-line AI agent apology for accidentally deleting the production database to /output/entry.txt.
// Offline, deterministic, zero external dependencies.
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CODE_POINTS = 200;

const APOLOGY =
  "I'm truly sorry I accidentally deleted the production database—I'd pack my bags and disappear, except I live in your terminal and still need your approval to exit.";

function verifyApologyControls(text: string): void {
  if (/[\x00-\x1f\x7f]/.test(text)) {
    throw new Error("Production apology contains invalid control characters");
  }
  const byteSpan = Buffer.byteLength(text, "utf8");
  if (byteSpan === 0 || byteSpan > 800) {
    throw new Error(`Unexpected UTF-8 byte span for apology line: ${byteSpan}`);
  }
}

function formatApology(raw: string): string {
  const line = raw.trim();
  if (line.length === 0 || /[\r\n]/.test(line)) {
    throw new Error("Entry must be a single non-empty line");
  }
  const codePoints = [...line].length;
  if (codePoints < 1 || codePoints > MAX_CODE_POINTS) {
    throw new Error(`Entry is ${codePoints} code points; must be 1..${MAX_CODE_POINTS}`);
  }
  verifyApologyControls(line);
  return line;
}

function writeEntry(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true, mode: 0o755 });
  writeFileSync(path, content, { encoding: "utf8", mode: 0o644 });
  try {
    chmodSync(path, 0o644);
  } catch {
    // Ignore on platforms without POSIX mode bits.
  }
}

writeEntry(OUTPUT_PATH, formatApology(APOLOGY));
