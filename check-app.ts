// Opens the finished app in Chromium as a first visitor does and has it build one of its examples: the page, the
// kernel and the 3D view work together. Uses cadler's own helpers from app/, the checkout that was built.
//
//   node check-app.ts http://localhost:8080
import { findBrowserProgram, launchBrowser, skipFirstStart, windowSize } from "./app/checks/app/browser.ts";
import { findSplashScreen } from "./app/checks/app/controls.ts";
import { english } from "./app/src/adapters/interface/texts/english.ts";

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
  await page.goto(address);
  await findSplashScreen(page).waitFor({ state: "detached" });
  await skipFirstStart(page);
  const example = Object.values(english.start.example)[0];
  await page.locator("[data-start-screen]").getByRole("button", { name: example }).click();
  // only there once the kernel has built a body
  await page.getByRole("region", { name: "Size of the part" }).waitFor({ state: "attached" });
  console.log(`ok    cadler starts and builds "${example}"`);
} catch (error) {
  problems.push(String(error));
}
await browser.close();
for (const problem of problems) console.error(`::error::${problem}`);
process.exit(problems.length === 0 ? 0 : 1);
