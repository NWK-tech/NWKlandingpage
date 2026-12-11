import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("NWK Institutional Website", () => {
  test("loads without console/page errors and passes axe-core WCAG AA checks", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Engenharia digital.");

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("has no horizontal overflow across responsive widths", async ({ page }) => {
    const widths = [320, 375, 390, 768, 1024, 1440, 1920];
    await page.goto("/");

    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow, `Overflow detected at ${width}px`).toBe(false);
    }
  });

  test("presents the three products, business ideas, steps and contact form", async ({ page }) => {
    await page.goto("/");

    for (const id of ["solucoes", "ideias", "metodologia", "sobre", "contato"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(page.locator("#ideias").getByRole("listitem")).toHaveCount(5);
    await expect(page.locator("#metodologia").getByRole("listitem")).toHaveCount(4);

    // Contact form: solution type is a radio group
    await page.getByRole("radio", { name: "Aplicativo" }).check({ force: true });
    await expect(page.getByRole("radio", { name: "Aplicativo" })).toBeChecked();

    // Contact form validation
    await page.getByLabel(/Nome/i).fill("Ana Beatriz");
    await page.getByLabel(/E-mail/i).fill("ana@exemplo.com.br");
    await page
      .getByLabel(/Descrição do projeto/i)
      .fill("Projeto de plataforma web institucional e sistema interno sob medida.");
    await page.getByRole("button", { name: /Validar solicitação/i }).click();

    await expect(page.getByRole("status")).toContainText("validados localmente");
  });

  test("supports mobile menu and reduced motion preference", async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    if (isMobile) {
      const menuBtn = page.getByRole("button", { name: /Abrir menu de navegação/i });
      await menuBtn.click();
      await expect(page.getByRole("navigation", { name: "Navegação mobile" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("navigation", { name: "Navegação mobile" })).toBeHidden();
    } else {
      await page.keyboard.press("Tab");
      const skipLink = page.getByRole("link", { name: /Pular para o conteúdo principal/i });
      await expect(skipLink).toBeFocused();
    }
  });

  test("isolated proposals (/propostas/a and /propostas/b) pass axe-core WCAG AA and have zero overflow", async ({
    page,
  }) => {
    for (const route of ["/propostas", "/propostas/a", "/propostas/b"]) {
      await page.goto(route);
      const scan = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(scan.violations, `Axe violations on ${route}`).toEqual([]);

      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow, `Overflow detected on ${route}`).toBe(false);
    }
  });

  test("reduced motion shows the finished screens without dot canvases", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await expect(page.locator("#solucoes svg[role=img]:visible")).toHaveCount(3);
    await expect(page.locator("main canvas:visible")).toHaveCount(1); // só a hero
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
  });
});
