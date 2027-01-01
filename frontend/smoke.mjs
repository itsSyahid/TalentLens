import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "msedge",
});
const root = process.env.URL || "http://127.0.0.1:8190/";
const errors = [];
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 920 } });
    p.setDefaultTimeout(14000);
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("response", (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    const btn = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    async function verify(name, shot = false) {
      await p.waitForTimeout(480);
      if (shot)
        await p.screenshot({ path: "../docs/" + name + width + ".png" });
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push("overflow " + name + width);
    }
    try {
      await p.goto(root);
      await p.waitForSelector(".art");
      await verify("landing", true);
      await btn("Explore Live Demo");
      await p
        .locator(".narrow button")
        .nth(width === 1440 ? 0 : 1)
        .click();
      await p.waitForSelector(".spread");
      await verify("desk", true);
      await p
        .locator(".spread button")
        .filter({ hasText: "Nara" })
        .first()
        .click();
      await p.waitForSelector(".intel");
      await verify("profile", true);
      await btn("Prepare questions");
      await p.locator("textarea[name=text]").fill("Mock note");
      await btn("Add note");
      await p
        .locator("p.line")
        .filter({ hasText: "Mock note" })
        .last()
        .waitFor();
      await p.goto(root + "#Applicants");
      await p.waitForSelector(".person");
      await btn("Kanban");
      await verify("kanban");
      await p.locator(".person select").first().selectOption("Final review");
      await btn("Undo");
      await p.waitForTimeout(750);
      await p.goto(root + "#Recruitment");
      await btn("View page ↗");
      await btn("Apply Now");
      await p.locator("[name=q0]").fill("Demo response");
      await p.locator("[name=consent]").check();
      await btn("Submit application");
      await p.waitForSelector('button:has-text("Withdraw")');
      await verify("portal");
      p.on("dialog", (d) => d.accept());
      await btn("Withdraw & delete");
      await p.waitForSelector('button:has-text("Withdraw")', {
        state: "detached",
      });
      await p.goto(root + "#build");
      await p.locator("[name=title]").fill("Test opportunity");
      await btn("Add question");
      await p.locator("[placeholder=Question]").fill("Tell us about a project");
      await btn("Preview");
      await btn("← Back to editor");
      await btn("Publish");
      await p.getByText("Test opportunity", { exact: true }).first().waitFor();
      await verify("builder");
      console.log(width, "OK");
    } catch (e) {
      console.log((await p.locator("body").innerText()).slice(-550));
      errors.push(e.message.slice(0, 300));
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
