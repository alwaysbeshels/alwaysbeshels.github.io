import fs from "node:fs";
import path from "node:path";

const from = path.join(process.cwd(), "dist", "pagefind");
const to = path.join(process.cwd(), "public", "pagefind");

if (!fs.existsSync(from)) {
  console.error("dist/pagefind is missing. Run npm run build first.");
  process.exit(1);
}

fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true });
console.log("Copied dist/pagefind to public/pagefind");
