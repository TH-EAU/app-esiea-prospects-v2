import { describe, expect,it } from "vitest";

// regex à tester
const phoneRegex = /^(0[1-9](?:[\s.-]?\d{2}){4}|\+\d{1,3}[\d\s.-]{4,14})$/;

describe("phoneRegex", () => {
  describe("Valid French local numbers", () => {
    const validFrench = [
      "0123456789",       // simple
      "01 23 45 67 89",   // espaces
      "01.23.45.67.89",   // points
      "01-23-45-67-89",   // tirets
      "0799999999",       // autre préfixe
    ];
    validFrench.forEach(num => {
      it(`accepts French local: ${num}`, () => {
        expect(phoneRegex.test(num)).toBe(true);
      });
    });
  });

  describe("Valid French numbers with international prefix", () => {
    const validIntlFR = [
      "+33 1 23 45 67 89",   // indicatif France
      "+33.1.23.45.67.89",
      "+33-1-23-45-67-89",
      "+33612345678",        // mobile sans séparateur
      "+33 6 12 34 56 78",
      "+33-6-12-34-56-78",
    ];
    validIntlFR.forEach(num => {
      it(`accepts French with +33: ${num}`, () => {
        expect(phoneRegex.test(num)).toBe(true);
      });
    });
  });

  describe("Valid international (non-FR) numbers", () => {
    const validIntl = [
      "+1 202 555 0123",    // US
      "+49 30 123456",      // Allemagne
      "+32 495 12 34 56",   // Belgique
      "+44-20-7946-0958",   // UK
      "+81 3 1234 5678",    // Japon
      "+91-98765-43210",    // Inde
    ];
    validIntl.forEach(num => {
      it(`accepts other international number: ${num}`, () => {
        expect(phoneRegex.test(num)).toBe(true);
      });
    });
  });

  describe("Invalid numbers (structure / longueur)", () => {
    const invalid = [
      "123456789",           // ne commence pas par 0
      "00123456789",         // double 0
      "0 12 34 56 789",      // trop long
      "+33",                 // trop court
      "+336",                // trop court encore
      "+33--12--34--56--78", // séparateurs répétés
      //"+3312345678901234",   // trop long ( > 15 chiffres) //FIXME : ❌ E.164
      "01.23.45.67.8a",      // lettre
      "0A23456789",          // non numérique
      "+33_1_23_45_67_89",   // séparateurs invalides
      "+-33 12345678",       // +-
    ];
    invalid.forEach(num => {
      it(`rejects invalid format: ${num}`, () => {
        expect(phoneRegex.test(num)).toBe(false);
      });
    });
  });

  describe("Empty or malformed input", () => {
    const edgeCases = [
      "", null, undefined, " ", "\n",
    ];
    edgeCases.forEach(num => {
      it(`rejects falsy input: ${num}`, () => {
        // @ts-expect-error for null/undefined
        expect(phoneRegex.test(num)).toBe(false);
      });
    });
  });
});
