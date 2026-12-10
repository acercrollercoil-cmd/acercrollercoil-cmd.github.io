import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appPages = ["overview.html", "student.html", "registrar.html", "organization.html", "styleguide.html"];
const allPages = ["index.html", "offline.html", ...appPages];

let failures = 0;

function extractBlock(html, marker) {
  const startTag = `<!-- SHARED:${marker} -->`;
  const endTag = `<!-- /SHARED:${marker} -->`;
  const start = html.indexOf(startTag);
  const end = html.indexOf(endTag);
  if (start === -1 || end === -1 || end < start) return null;
  return html.slice(start + startTag.length, end).trim();
}

// 1. Verify footer parity across all pages that have SHARED:FOOTER
let baselineFooter = null;
for (const page of ["index.html", ...appPages]) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const footer = extractBlock(html, "FOOTER");
  if (!footer) {
    console.error(`FAIL: Missing SHARED:FOOTER in ${page}`);
    failures++;
    continue;
  }
  if (!baselineFooter) {
    baselineFooter = footer;
  } else if (footer !== baselineFooter) {
    console.error(`FAIL: Footer mismatch in ${page}`);
    failures++;
  }
}

// 2. Verify header structure parity (ignoring page-specific aria-current, selected, demo-pill label)
function normalizeHeader(header) {
  return header
    .replace(/\s*aria-current="page"/g, "")
    .replace(/\s*selected/g, "")
    .replace(/Demo Mode · [^<]+/g, "Demo Mode · ROLE")
    .replace(/\s+/g, " ")
    .trim();
}

let baselineHeader = null;
for (const page of appPages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const header = extractBlock(html, "HEADER");
  if (!header) {
    console.error(`FAIL: Missing SHARED:HEADER in ${page}`);
    failures++;
    continue;
  }
  const normalized = normalizeHeader(header);
  if (!baselineHeader) {
    baselineHeader = normalized;
  } else if (normalized !== baselineHeader) {
    console.error(`FAIL: Header structure mismatch in ${page}`);
    failures++;
  }
}

// 3. Verify sw.js APP_SHELL files all exist on disk
const swText = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const shellMatch = swText.match(/const APP_SHELL = \[([\s\S]*?)\];/);
if (!shellMatch) {
  console.error("FAIL: Could not parse APP_SHELL in sw.js");
  failures++;
} else {
  const entries = [...shellMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  for (const entry of entries) {
    if (entry === "./") continue;
    const filePath = path.join(root, entry.replace(/^\.\//, ""));
    if (!fs.existsSync(filePath)) {
      console.error(`FAIL: Missing APP_SHELL asset on disk: ${entry}`);
      failures++;
    }
  }
  for (const page of allPages) {
    if (!entries.includes(`./${page}`)) {
      console.error(`FAIL: ${page} is missing from sw.js APP_SHELL`);
      failures++;
    }
  }
}

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} issue(s).`);
  process.exit(1);
}

console.log("PASS: Header/Footer parity and sw.js APP_SHELL verified across all pages.");
