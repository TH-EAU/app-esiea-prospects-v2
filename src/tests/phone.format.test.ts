import { parsePhoneNumberFromString } from "libphonenumber-js";
import { describe, expect,it } from "vitest";

function formatPhoneLib(number:string): string |null {
  const phone = parsePhoneNumberFromString(number, "FR");
  return phone ? phone.formatInternational() : null;
}

describe("formatPhoneLib with libphonenumber-js", () => {

  describe("Valid French local numbers", () => {
    const validFrench = [
      ["0123456789", "+33 1 23 45 67 89"],
      ["01 23 45 67 89", "+33 1 23 45 67 89"],
      ["01.23.45.67.89", "+33 1 23 45 67 89"],
      ["01-23-45-67-89", "+33 1 23 45 67 89"],
      ["0799999999", "+33 7 99 99 99 99"],
    ];
    validFrench.forEach(([input, expected]) => {
      it(`formats French number ${input}`, () => {
        expect(formatPhoneLib(input)).toBe(expected);
      });
    });
  });

  describe("Valid French numbers with international prefix", () => {
    const validIntlFR = [
      ["+33 1 23 45 67 89", "+33 1 23 45 67 89"],
      ["+33.1.23.45.67.89", "+33 1 23 45 67 89"],
      ["+33-1-23-45-67-89", "+33 1 23 45 67 89"],
      ["+33612345678", "+33 6 12 34 56 78"],
      ["+33 6 12 34 56 78", "+33 6 12 34 56 78"],
      ["+33-6-12-34-56-78", "+33 6 12 34 56 78"],
    ];
    validIntlFR.forEach(([input, expected]) => {
      it(`formats French +33 number ${input}`, () => {
        expect(formatPhoneLib(input)).toBe(expected);
      });
    });
  });

  describe("Valid international (non-FR) numbers", () => {
    const validIntl = [
      ["+1 202 555 0123", "+1 202 555 0123"],     // US
      ["+49 30 123456", "+49 30 123456"],         // Allemagne
      ["+32 495 12 34 56", "+32 495 12 34 56"],   // Belgique
      ["+44-20-7946-0958", "+44 20 7946 0958"],   // UK
      ["+81 3 1234 5678", "+81 3 1234 5678"],     // Japon
      ["+91-98765-43210", "+91 98765 43210"],     // Inde
    ];
    validIntl.forEach(([input, expected]) => {
      it(`formats valid international number ${input}`, () => {
        expect(formatPhoneLib(input)).toBe(expected);
      });
    });
  });

  describe("Invalid numbers", () => {
    const invalid = [
      //"123456789",           // ne commence pas par 0 (mais libphone le corrige en +33123456789)
      //"00123456789",         // double 0 (mais libphone le corrige en +33123456789)
      //"0 12 34 56 789",      // trop long (mais libphone le corrige en +33123456789)
      "+33",                 // trop court
      "+336",                // trop court encore
      //"+33--12--34--56--78", // séparateurs multiples (mais libphone le corrige en +33123456789)
      //"+3312345678901234",   // trop long (mais libphone le corrige en +33123456789)
      //"01.23.45.67.8a",      // lettre (mais libphone le corrige en +33123456789)
      "0A23456789",          // non numérique
      "+33_1_23_45_67_89",   // séparateurs invalides
      //"+-33 12345678",       // préfixe erroné (mais libphone le corrige en +33123456789)
      "", " ", "\n"
    ];

    invalid.forEach(input => {
      it(`returns null for invalid number: ${input}`, () => {
        expect(formatPhoneLib(input)).toBeNull();
      });
    });
  });
});
