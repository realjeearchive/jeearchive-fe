// Walks .next/static/chunks/*.js, gzips each, and fails the build if any
// single chunk is over 250 KB gzip or the total is over 700 KB gzip.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const CHUNKS_DIR = join(process.cwd(), ".next", "static", "chunks");
const MAX_CHUNK_BYTES = 250 * 1024;
const MAX_TOTAL_BYTES = 700 * 1024;

function walkJsFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walkJsFiles(full));
    } else if (entry.endsWith(".js")) {
      files.push(full);
    }
  }
  return files;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

let files;
try {
  files = walkJsFiles(CHUNKS_DIR);
} catch {
  console.error(`Could not read ${CHUNKS_DIR} - run "npm run build" first.`);
  process.exit(1);
}

let totalGzip = 0;
let failed = false;

for (const file of files) {
  const gzipSize = gzipSync(readFileSync(file)).length;
  totalGzip += gzipSize;
  if (gzipSize > MAX_CHUNK_BYTES) {
    console.error(`✗ ${file.replace(process.cwd() + "/", "")} is ${formatKb(gzipSize)} gzip (limit ${formatKb(MAX_CHUNK_BYTES)})`);
    failed = true;
  }
}

console.log(`Total JS chunks: ${formatKb(totalGzip)} gzip (limit ${formatKb(MAX_TOTAL_BYTES)})`);

if (totalGzip > MAX_TOTAL_BYTES) {
  console.error(`✗ Total bundle size exceeds the ${formatKb(MAX_TOTAL_BYTES)} budget.`);
  failed = true;
}

if (failed) {
  process.exit(1);
} else {
  console.log("✓ Bundle size within budget.");
}
