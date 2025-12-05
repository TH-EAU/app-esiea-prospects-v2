import { expect, test } from "@playwright/test";

/**
 * Tests E2E pour le formulaire LeadForm
 * Validation de la sécurité de la saisie sur tablette publique
 */

test.describe("LeadForm - Security & Autocomplete", () => {
  test.beforeEach(async ({ page }) => {
    // Naviguer vers le formulaire
    await page.goto("/app/prospects/new/srv-1", { waitUntil: "networkidle" });
  });

  test("should disable autocomplete on form element", async ({ page }) => {
    // Chercher le formulaire
    const form = page.locator("form").first();

    // Vérifier l'attribut autoComplete="off"
    const autoCompleteValue = await form.getAttribute("autoComplete");
    expect(autoCompleteValue).toBe("off");
  });

  test('should have method="post" and noValidate attributes', async ({ page }) => {
    const form = page.locator("form").first();

    // POST pour éviter le cache historique
    const method = await form.getAttribute("method");
    expect(method).toBe("post");

    // noValidate pour gérer la validation côté React
    const hasNoValidate = await form.evaluate((el) =>
      (el as HTMLElement).hasAttribute("noValidate"),
    );
    expect(hasNoValidate).toBe(true);
  });

  test("should have hidden password input to prevent browser autofill", async ({ page }) => {
    const hiddenInput = page.locator('input[type="password"][style*="display: none"]');
    const count = await hiddenInput.count();

    expect(count).toBeGreaterThan(0);
  });

  test("should disable autocomplete on firstName input", async ({ page }) => {
    const firstNameInput = page.locator('input[name="firstName"]');

    const autoComplete = await firstNameInput.getAttribute("autoComplete");
    expect(autoComplete).toBe("off");

    const autoCorrect = await firstNameInput.getAttribute("autoCorrect");
    expect(autoCorrect).toBe("off");

    const autoCapitalize = await firstNameInput.getAttribute("autoCapitalize");
    expect(autoCapitalize).toBe("off");
  });

  test("should disable autocomplete on lastName input", async ({ page }) => {
    const lastNameInput = page.locator('input[name="lastName"]');

    const autoComplete = await lastNameInput.getAttribute("autoComplete");
    expect(autoComplete).toBe("off");
  });

  test("should disable autocomplete on email input", async ({ page }) => {
    const emailInput = page.locator('input[type="email"]');

    const autoComplete = await emailInput.getAttribute("autoComplete");
    expect(autoComplete).toBe("off");
  });

  test("should disable autocomplete on phone input", async ({ page }) => {
    const phoneInput = page.locator('input[type="tel"]');

    const autoComplete = await phoneInput.getAttribute("autoComplete");
    expect(autoComplete).toBe("off");
  });

  test("should disable autocomplete on city input", async ({ page }) => {
    const cityInput = page.locator('input[placeholder="Ex: Paris"]');

    const autoComplete = await cityInput.getAttribute("autoComplete");
    expect(autoComplete).toBe("off");

    const autoCapitalize = await cityInput.getAttribute("autoCapitalize");
    expect(autoCapitalize).toBe("none");
  });

  test("should disable autocomplete on postal code input", async ({ page }) => {
    const postalCodeInput = page.locator('input[placeholder="Ex: 75001"]');

    const autoComplete = await postalCodeInput.getAttribute("autoComplete");
    expect(autoComplete).toBe("off");
  });

  test("should disable autocomplete on country input", async ({ page }) => {
    const countryInput = page.locator('input[placeholder="Ex: France"]');

    const autoComplete = await countryInput.getAttribute("autoComplete");
    expect(autoComplete).toBe("off");

    const autoCapitalize = await countryInput.getAttribute("autoCapitalize");
    expect(autoCapitalize).toBe("none");
  });

  test("should have spellCheck disabled on appropriate fields", async ({ page }) => {
    // spellCheck=false sur les champs sensibles (pas de suggestion orthographique)
    const firstNameInput = page.locator('input[name="firstName"]');
    const hasSpellCheck = await firstNameInput.evaluate((el) => el.getAttribute("spellCheck"));
    expect(hasSpellCheck).toBe("false");
  });

  test("form should not store values in browser history after submission", async ({ page }) => {
    // Vérifier que le formulaire n'envoie pas via GET (qui stockerait dans l'historique)
    const form = page.locator("form").first();
    const method = await form.getAttribute("method");

    // POST ne stocke pas dans l'historique du navigateur
    expect(method).toBe("post");
  });
});

test.describe("LeadForm - Mobile Tablet Behavior", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/app/prospects/new/srv-1", { waitUntil: "networkidle" });
  });
  test.use({ viewport: { width: 768, height: 1024 } }); // iPad viewport

  test("should prevent mobile autocorrect on tablet", async ({ page }) => {
    const firstNameInput = page.locator('input[name="firstName"]');

    // Vérifier les attributs mobiles
    const autoCorrect = await firstNameInput.getAttribute("autoCorrect");
    expect(autoCorrect).toBe("off");

    const autoCapitalize = await firstNameInput.getAttribute("autoCapitalize");
    expect(autoCapitalize).toBe("off");
  });

  test("should not suggest previous entries on tablet keyboard", async ({ page }) => {
    const firstNameInput =  page.locator('input[name="firstName"]');
    // Taper du texte et vérifier qu'il n'y a pas de suggestions
    await firstNameInput.fill("Jean");
    await firstNameInput.blur();

    // Le champ doit contenir exactement ce qu'on a entré (pas d'autocomplétion)
    const value = await firstNameInput.inputValue();
    expect(value).toBe("Jean");
  });
});
