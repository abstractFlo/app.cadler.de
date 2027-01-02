// Opens the finished app in Chromium as a first visitor does and builds a block by its buttons: the page, the kernel
// and the 3D view work together. Uses cadler's own helpers from app/, the checkout that was built.
//
//   node check-app.ts http://localhost:8080
import { findBrowserProgram, launchBrowser, windowSize } from "./app/checks/app/browser.ts";
import { buildBlock } from "./app/checks/app/controls.ts";

const address = process.argv[2];
if (!address) throw new Error("which address?");

const browser = await launchBrowser(findBrowserProgram());
const page = await browser.newPage({ viewport: windowSize });
page.setDefaultTimeout(60_000);
const problems: string[] = [];
page.on("console", (message) => {
  if (message.type() === "error") problems.push(`console: ${message.text()}`);
});
page.on("pageerror", (error) => problems.push(`error: ${error.message}`));
page.on("response", (response) => {
  if (!response.ok()) problems.push(`${response.status()}: ${response.url()}`);
});

try {
  await buildBlock(page, { address });
  // only there once the kernel has built a body
  await page.getByRole("region", { name: "Size of the part" }).waitFor({ state: "attached" });
  console.log(`ok    cadler starts and builds a block`);
} catch (error) {
  problems.push(String(error));
}
await browser.close();
for (const problem of problems) console.error(`::error::${problem}`);
process.exit(problems.length === 0 ? 0 : 1);
