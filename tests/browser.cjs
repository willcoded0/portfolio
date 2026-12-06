const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const base = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:8768";
const artifacts = process.env.JCODE_SCRATCH_DIR || path.resolve("artifacts");
fs.mkdirSync(artifacts, { recursive: true });
const projects = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../content/projects.json"), "utf8"),
).filter((project) => project.published);
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ||
      (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    headless: true,
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const paths = [
    "/",
    "/about/",
    "/projects/",
    "/skills/",
    "/resume/",
    "/contact/",
    ...projects.map((project) => `/projects/${project.slug}/`),
  ];
  for (const path of paths) {
    const r = await page.goto(base + path);
    assert.equal(r.status(), 200, path);
    await page.evaluate(() => document.fonts.ready);
    await page.locator("img").evaluateAll((imgs) =>
      Promise.all(
        imgs.map((i) => {
          i.loading = "eager";
          return i.decode().catch(() => {});
        }),
      ),
    );
    const broken = await page
      .locator("img")
      .evaluateAll((imgs) =>
        imgs
          .filter((i) => !i.complete || i.naturalWidth === 0)
          .map((i) => i.src),
      );
    assert.deepEqual(broken, [], path);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    if (axe.violations.length)
      console.log(
        "AXE",
        path,
        JSON.stringify(
          axe.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.map((n) => ({
              target: n.target,
              summary: n.failureSummary,
            })),
          })),
        ),
      );
    assert.equal(axe.violations.length, 0, "accessibility " + path);
  }
  await page.goto(base + "/");
  await page.screenshot({
    path: artifacts + "/portfolio-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/projects/");
  await page
    .getByRole("button", { name: "Data & analytics", exact: true })
    .click();
  assert.equal(
    await page.locator(".project-card:visible").count(),
    projects.filter((p) => p.category === "Data & analytics").length,
  );
  await page.getByRole("button", { name: "All work", exact: true }).click();
  assert.equal(
    await page.locator(".project-card:visible").count(),
    projects.length,
  );
  await page
    .getByRole("button", { name: "Research & strategy", exact: true })
    .click();
  assert.equal(
    await page.locator(".project-card:visible").count(),
    projects.filter((p) => p.category === "Research & strategy").length,
  );
  await page.getByRole("button", { name: "All work", exact: true }).click();
  await page.getByRole("button", { name: "Ask my AI assistant" }).click();
  assert.equal(
    await page
      .locator("#chat-input")
      .evaluate((e) => e === document.activeElement),
    true,
  );
  await page.route("https://ollama.batmap.win/api/portfolio-chat", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.locator("#chat-input").fill("What do you build?");
  await page.getByRole("button", { name: "Send question" }).click();
  await page
    .getByText("The self-hosted assistant is unavailable right now.", {
      exact: false,
    })
    .waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#chat-panel").isVisible(), false);
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(base + path);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        true,
        "overflow " + width + " " + path,
      );
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(base + "/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "About", exact: true }).click();
  assert.ok(page.url().endsWith("/about/"));
  await page.goto(base + "/");
  await page.locator("img").evaluateAll((imgs) =>
    Promise.all(
      imgs.map((i) => {
        i.loading = "eager";
        return i.decode().catch(() => {});
      }),
    ),
  );
  await page.screenshot({
    path: artifacts + "/portfolio-mobile.png",
    fullPage: true,
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
    "auto",
  );
  const noJS = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  const fallback = await noJS.newPage();
  await fallback.goto(base + "/");
  assert.equal(
    await fallback
      .getByRole("link", { name: "About", exact: true })
      .isVisible(),
    true,
  );
  assert.equal(
    await fallback
      .getByRole("button", { name: "Ask my AI assistant" })
      .isVisible(),
    false,
  );
  await fallback.getByRole("link", { name: "About", exact: true }).click();
  assert.ok(fallback.url().endsWith("/about/"));
  await noJS.close();
  assert.deepEqual(errors, []);
  console.log(
    `PASS: ${paths.length} routes, axe accessibility, ${paths.length * 4} responsive checks, filters, mobile navigation, assistant failure recovery, Escape, reduced motion and no-JavaScript navigation.`,
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
