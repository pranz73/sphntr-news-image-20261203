// Entrypoint for the news-image-20261203 entry.
// Renders THE MERIDIAN RECORD front page for 3 December 2026 and writes
// entry.png plus a small index.html preview into the output directory.
// The grader mounts the repo read-only, so nothing is ever written
// into the repository directory itself.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { render, encodePng } from "./render.mjs";

const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(OUT, { recursive: true });

const png = encodePng(render());
writeFileSync(join(OUT, "entry.png"), png);

const html = [
  "<!doctype html>",
  '<html lang="en">',
  "<head>",
  '<meta charset="utf-8">',
  "<title>THE MERIDIAN RECORD - 3 December 2026</title>",
  "<style>body{margin:0;background:#e9e2d2;display:flex;flex-direction:column;align-items:center;font-family:Georgia,serif}h1{font-size:20px;margin:18px 0 6px}p{margin:0 0 14px;color:#444}img{max-width:min(94vw,1024px);box-shadow:0 4px 24px rgba(0,0,0,.25)}</style>",
  "</head>",
  "<body>",
  "<h1>THE MERIDIAN RECORD</h1>",
  "<p>Thursday, 3 December 2026 - the day's world news in one image.</p>",
  '<img src="entry.png" alt="Broadsheet front page summarising 3 December 2026 world news">',
  "</body>",
  "</html>",
  "",
].join("\n");
writeFileSync(join(OUT, "index.html"), html);

console.log(`entry.png written: ${png.length} bytes`);
