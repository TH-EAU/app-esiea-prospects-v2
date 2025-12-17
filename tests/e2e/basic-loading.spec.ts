import { expect, test } from "@playwright/test";

import MockControl from "../utils/mock-control";
const mockControl = new MockControl();

test.beforeAll(async () => {
  console.log("SERVERS STARTED");
  const r = await fetch("http://127.0.0.1:4000/health");
  r.json()
    .then((data) => {
      console.log("Exhibitions data loaded:", data);
    })
    .catch((err) => {
      console.error("Failed to load exhibitions data:", err);
    });
  await mockControl.disableError();
  await mockControl.reset();
});

test("charge la page simplement", async ({ page }) => {
  await page.goto("/app/", { waitUntil: "networkidle" });

  //expect the ESIEA logo to be loaded
  await expect(page.locator('img[alt="ESIEA Logo"]')).toBeVisible();

  await expect(page.locator("text=Salons")).toBeVisible();

  // Attend que les données du serveur arrivent, les salon
  await expect(page.getByTestId("exhibition-item")).toHaveCount(4);
});
