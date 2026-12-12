import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const ssrDir = path.join(distDir, ".ssr");
const indexPath = path.join(distDir, "index.html");
const placeholder = "<!--app-html-->";

const template = fs.readFileSync(indexPath, "utf8");
if (!template.includes(placeholder)) {
  throw new Error(`Expected ${placeholder} placeholder in ${indexPath}`);
}

const serverEntry = path.join(ssrDir, "entry-server.js");
const { render } = await import(pathToFileURL(serverEntry).href);
const appHtml = render();

const finalHtml = template.replace(placeholder, appHtml);

// Verify key SSR structured metadata elements exist in the static HTML sent to crawlers.
const requiredMarkers = [
  "<table",
  "$0 / Free / Open Source CLI (Apache-2.0)",
  "RunPod REST API v2",
  "RunPod Serverless vLLM",
  "SkyPilot",
  "Modal / Baseten / Replicate",
  "application/ld+json",
  "SoftwareApplication",
  "FAQPage",
];

for (const marker of requiredMarkers) {
  if (!finalHtml.includes(marker)) {
    throw new Error(`Prerender verification failed: missing ${JSON.stringify(marker)} in dist/index.html`);
  }
}

fs.writeFileSync(indexPath, finalHtml, "utf8");
fs.rmSync(ssrDir, { recursive: true, force: true });

const tableCount = (finalHtml.match(/<table\b/g) ?? []).length;
console.log(`Prerendered ${indexPath} (${finalHtml.length} bytes, ${tableCount} HTML tables).`);
