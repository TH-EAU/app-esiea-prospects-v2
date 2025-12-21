import { expect, test } from "@playwright/test";

import mockLead from "../fixtures/lead.json" assert { type: "json" };
import MockControl from "../utils/mock-control";
import { seedIndexedDB } from "./seed-indexedDB";

const mockControl = new MockControl();

test.describe("Toaster - Leadlist", () => {
  test.beforeEach(async ({ page }) => {
    //HACK : force playwright chromium to set a domain https://github.com/cloudflare/puppeteer/issues/85#issuecomment-2459766104
    await page.goto("/app/prospects/srv-1");
    await seedIndexedDB(page, mockLead);
    await mockControl.reset();
    await page.goto("/app/prospects/srv-1");
  });

  test.afterEach(async () => {
    await mockControl.disableError();
    await mockControl.reset();
  });

  test("affiche un toaster d'erreur lors d'un échec de synchronisation", async ({ page }) => {
    // -- Simule une erreur API
    await mockControl.enableError("validation", "INVALID_EMAIL", "Email invalide", "email");

    // -- Sélectionne un prospect
    await page.locator('[data-part="root"]:has-text("Tout sélectionner")').click();

    // Vérifie l'activation de l'ActionBar
    await expect(page.getByRole("button", { name: /Synchroniser/i })).toBeVisible();

    // -- Action : synchronisation
    await page.getByRole("button", { name: /Synchroniser/i }).click();

    // -- Toast attendu
    const toast = page.locator('[data-scope="toast"][data-part="root"]').first();

    await expect(toast).toBeVisible();
    await expect(toast).toContainText("Impossible de synchroniser");
    await expect(toast).toContainText("Email invalide");

    // -- Vérifie le data-type = error (Chakra v3)
    await expect(toast).toHaveAttribute("data-type", "error");
  });
});
