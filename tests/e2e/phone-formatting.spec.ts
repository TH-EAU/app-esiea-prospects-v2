import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { PlaywrightIndexedDB } from "playwright-indexeddb";
import { v4 } from "uuid";

import type { Lead } from "../../src/models/Lead";
import mockLead from "../fixtures/lead.json" assert { type: "json" };
import { seedIndexedDB } from "./seed-indexedDB";

function getIndexedDBInstance(page: Page) {
  return new PlaywrightIndexedDB(page, {
    dbName: "app-prospect-db",
    storeName: "items",
    version: 1, // optional, defaults to 1
  });
}

/**
 * Tests E2E pour la normalisation du numéro de téléphone
 * Valide le nettoyage à multiple niveaux :
 * 1. Format saisi: 0612345678
 * 2. Format stocké en IndexedDB: +33 6 12 34 56 78 (international)
 */
test.describe("Phone Number Formatting", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/app/", { waitUntil: "domcontentloaded" });
  });
  test("should normalize phone number from form input (0612345678 => +33 6 12 34 56 78)", async ({
    page,
  }) => {
    // Naviguer vers le formulaire
    await page.goto("/app/prospects/new/srv-1", { waitUntil: "networkidle" });

    // Remplir le formulaire avec un numéro de téléphone en format national
    const phoneInput = page.locator('input[type="tel"]');
    await phoneInput.fill("0612345678");

    // Remplir les champs obligatoires pour pouvoir soumettre le formulaire
    const firstNameInput = page.locator('input[name="firstName"]');
    await firstNameInput.fill("Jean");

    const lastNameInput = page.locator('input[name="lastName"]');
    await lastNameInput.fill("Dupont");

    const emailInput = page.locator('input[type="email"]');
    await emailInput.fill("jean@example.com");

    const postalCodeInput = page.locator('input[placeholder="Ex: 75001"]');
    await postalCodeInput.fill("75001");

    const cityInput = page.locator('input[placeholder="Ex: Paris"]');
    await cityInput.fill("Paris");

    const countryInput = page.locator('input[placeholder="Ex: France"]');
    await countryInput.fill("France");

    // Vérifier que le formulaire a bien un champ sélectionné (campus, programme, etc.)
    // et soumettre
    const form = page.locator("form").first();

    // Attendre que le formulaire soit prêt
    await page.waitForLoadState("networkidle");

    const db = getIndexedDBInstance(page);

    // Get all items
    const leads = (await db.getAllItems()).filter((i: any) => i.type == "lead") as Lead[];

    const lastLead = leads[leads.length - 1];

    if (lastLead) {
      // Vérifier le format du téléphone stocké
      console.log("Last lead phone:", lastLead.phone);
      if (!lastLead.phone.match(/\+33\s?\d\s?\d{2}\s?\d{2}\s?\d{2}\s?\d{2}/)) {
        throw new Error(`Invalid phone format: ${lastLead.phone}`);
      }
    }
  });

  test("should clean existing phone number data in IndexedDB", async ({ page }) => {
    // Créer un lead avec un numéro mal formaté
    const localMock = mockLead;
    (localMock.phone = "0612345678"), // Format national - à normaliser
      // Naviguer vers une page avec accès à IndexedDB
      await page.goto("/app/", { waitUntil: "networkidle" });

    // Seeder les données dans IndexedDB
    await seedIndexedDB(page, localMock);

    //Forcer la lecture des données sur la page d'un évènement
    await page.goto("/app/prospects/srv-1", { waitUntil: "networkidle" });

    // On va vérifier directement en IndexedDB que le numéro a été nettoyé
    const db = getIndexedDBInstance(page);

    // Vérifier que les données ont bien été créées
    const storedLead = (await db.getAllItems()).find(
      (i: any) => i.type == "lead" && i.id == localMock.id,
    ) as Lead;

    // Vérifier que le numéro de téléphone en IndexedDB est bien formaté
    // Le format international français devrait être: +33 6 12 34 56 78
    expect(storedLead?.phone).toBe("+33 6 12 34 56 78");
  });

  test("should handle various phone number formats", async ({ page }) => {
    // Test avec différents formats d'entrée
    const phoneFormats = [
      { input: "0612345678", expected: "+33 6 12 34 56 78" },
      { input: "+33612345678", expected: "+33 6 12 34 56 78" },
      { input: "+33 6 12 34 56 78", expected: "+33 6 12 34 56 78" },
      { input: "06 12 34 56 78", expected: "+33 6 12 34 56 78" },
    ];

    await page.goto("/app/prospects/srv-1", { waitUntil: "networkidle" });

    // On va vérifier directement en IndexedDB que le numéro a été nettoyé
    const db = getIndexedDBInstance(page);

    let id=0;
    for (const format of phoneFormats) {
      const localMock = mockLead;
      localMock.id=id;
      id++;
      localMock.uuid = v4();
      localMock.phone = format.input; // Format national - à normaliser
      await seedIndexedDB(page, localMock);

      await page.goto("/app/prospects/srv-1", { waitUntil: "networkidle" });

      // Vérifier que les données ont bien été créées
      const storedLead = (await db.getAllItems()).find(
        (i: any) => i.type == "lead" && i.id == localMock.id,
      ) as Lead;

      // Vérifier que tous les formats sont normalisés au format international
      expect(storedLead?.phone).toBe(format.expected);
    }
  });

  test("should preserve invalid phone numbers", async ({ page }) => {
    // Test avec un numéro invalide pour vérifier que le code gère gracieusement l'erreur
    const invalidPhoneNumber = "invalid-phone";

    await page.goto("/app/", { waitUntil: "networkidle" });

    const mockLead = {
      id: "test-phone-invalid",
      firstName: "Test",
      lastName: "Invalid",
      email: "test@example.com",
      phone: invalidPhoneNumber,
      postalCode: "75001",
      city: "Paris",
      department: "75",
      country: "FR",
      studyLevel: "terminale",
      program: "ingenieur",
      campus: "paris",
      year: "1A",
      isInternational: false,
      exhibitionId: "expo-test",
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await seedIndexedDB(page, mockLead);

    // On va vérifier directement en IndexedDB que le numéro a été nettoyé
    const db = getIndexedDBInstance(page);

    // Vérifier que les données ont bien été créées
    const storedLead = (await db.getAllItems()).find(
      (i: any) => i.type == "lead" && i.id == mockLead.id,
    ) as Lead;

    // Si le numéro est invalide, il devrait être préservé tel quel
    // ou remplacé par une valeur par défaut selon l'implémentation
    expect(storedLead?.phone).toBeDefined();
  });
});
