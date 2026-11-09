const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const { chromium } = require("@playwright/test");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(baseURL);
  await page.getByRole("heading", { name: "Bulbasaur", exact: true }).waitFor();
  assert.equal(await page.locator(".pokemon-card").count(), 151);
  await page.getByRole("textbox", { name: "Search" }).fill("006");
  await page.getByRole("textbox", { name: "Search" }).fill("#006");
  await page.getByRole("heading", { name: "Charizard", exact: true }).click();
  await page.getByRole("button", { name: "Add Charizard to team" }).click();
  await page
    .getByRole("button", { name: "Charizard is on your team" })
    .waitFor();
  await page.getByRole("link", { name: "View your team" }).click();
  await page
    .locator(".matchup")
    .filter({ has: page.locator(".type-rock") })
    .getByText("4×")
    .waitFor();
  await page.reload();
  await page.getByRole("heading", { name: "Charizard", exact: true }).waitFor();
  assert.deepEqual(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("violet-dex-team-v1")),
    ),
    [6],
  );
  await page.goto(baseURL);
  await page.getByRole("textbox", { name: "Search" }).fill("butterfree");
  await page.getByRole("button", { name: "Add Butterfree to team" }).click();
  await page.getByRole("link", { name: /My team/ }).click();
  await page.getByText("shared weaknesses detected").waitFor();
  await page.getByRole("button", { name: "Move Butterfree earlier" }).click();
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("violet-dex-team-v1"))[0] === 12,
  );
  await page.getByRole("button", { name: "Remove Charizard" }).click();
  assert.equal(await page.locator(".team-slot.empty").count(), 5);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.screenshot({ path: "tests/team-mobile.png", fullPage: true });
  await page.goto(baseURL);
  await page.getByRole("textbox", { name: "Search" }).fill("nonsense");
  await page.getByRole("heading", { name: "NO SIGNAL FOUND" }).waitFor();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await page
    .getByRole("combobox", { name: "Filter by type" })
    .selectOption("fire");
  assert.equal(await page.locator(".pokemon-card").count(), 12);
  await page
    .getByRole("combobox", { name: "Filter by type" })
    .selectOption("all");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "tests/pokedex-desktop.png", fullPage: false });
  // Full teams reject additions; keyboard controls can reorder without dragging.
  await page.evaluate(() =>
    localStorage.setItem(
      "violet-dex-team-v1",
      JSON.stringify([1, 2, 3, 4, 5, 6]),
    ),
  );
  await page.goto(baseURL + "/pokemon/7");
  await page.getByRole("button", { name: "Team full", exact: true }).waitFor();
  assert.ok(
    await page
      .getByRole("button", { name: "Team full", exact: true })
      .isDisabled(),
  );
  await page.goto(baseURL + "/team");
  await page.getByRole("button", { name: "Move Ivysaur earlier" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("violet-dex-team-v1"))[0] === 2,
  );
  // Force a fresh data request to verify the error and retry screens.
  const failurePage = await browser.newPage();
  await failurePage.route("**/data/pokedex.json", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await failurePage.goto(baseURL);
  await failurePage
    .getByRole("heading", { name: "CONNECTION INTERRUPTED" })
    .waitFor();
  await failurePage.unroute("**/data/pokedex.json");
  await failurePage.getByRole("button", { name: "Retry connection" }).click();
  await failurePage
    .getByRole("heading", { name: "Bulbasaur", exact: true })
    .waitFor();
  await failurePage.close();
  assert.deepEqual(errors, []);
  console.log(
    "Browser flow passed: search, details, add, analysis, persistence, reorder, remove, mobile, empty state, type filter.",
  );
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
