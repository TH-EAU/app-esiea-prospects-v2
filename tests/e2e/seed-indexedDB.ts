import type { Page } from "@playwright/test";

export async function seedIndexedDB(page: Page, mockLead: any) {
  await page.addInitScript(async (lead) => {
    //HACK : disable linter panic (mix between node import and browser import) with url as pure string.
    const browserImportPath = "/app/src/repositories/indexDb.ts";
    const { create, LeadBDType } = await import(browserImportPath);

    await create(LeadBDType, lead);
  }, mockLead);
}
