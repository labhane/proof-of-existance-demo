/* Create proof-of-existence-demo.zip excluding node_modules, dist, deployed, etc. */
const path = require("path");
const fs = require("fs");
const AdmZip = require("adm-zip");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "..", "proof-of-existence-demo.zip");
const IGNORE = new Set([
  "node_modules",
  "frontend/node_modules",
  "frontend/dist",
  "dist",
  "deployed",
  ".git",
  ".DS_Store"
]);

function shouldIgnore(relPath) {
  if (relPath === "") return false;
  for (const ig of IGNORE) {
    if (relPath === ig) return true;
    if (relPath.startsWith(ig + path.sep)) return true;
  }
  return false;
}

function addDir(zip, dir, base) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const rel = path.relative(base, full).replace(/\\/g, "/");
    if (shouldIgnore(rel)) continue;
    if (e.isDirectory()) {
      addDir(zip, full, base);
    } else if (e.isFile()) {
      zip.addLocalFile(full, path.dirname(rel));
    }
  }
}

function main() {
  const zip = new AdmZip();
  addDir(zip, ROOT, ROOT);
  zip.writeZip(OUT);
  console.log("Wrote ZIP:", OUT);
}

main();