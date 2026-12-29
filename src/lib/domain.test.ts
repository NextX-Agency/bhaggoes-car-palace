import { describe, expect, it } from "vitest";
import { bankFinancingText, buildWhatsAppLink, calculateFinance, findLocation, formatAmount, internalFinancingText, normalizeSiteSettings, parseLocations, parsePriceInput, safeExternalUrl, slugify, vehicleSpecifications, type Vehicle } from "./domain";

describe("dealership helpers", () => {
  it("reads prices the way people type them", () => {
    expect(["10000", "10.000", "10,000", "USD 10 000", "12500.50", "1.250.000"].map(parsePriceInput)).toEqual([10_000, 10_000, 10_000, 10_000, 12_500, 1_250_000]);
    expect([undefined, "", "abc", "0"].map(parsePriceInput)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("calculates a zero-interest loan without adding interest", () => {
    expect(calculateFinance(30_000, 5_000, 0, 50)).toEqual({ monthlyPayment: 500, totalInterest: 0, totalRepayment: 25_000 });
  });

  it("uses the amortization formula for an interest-bearing loan", () => {
    const result = calculateFinance(12_000, 2_000, 12, 12);
    expect(result?.monthlyPayment).toBeCloseTo(888.49, 2);
    expect(result?.totalInterest).toBeCloseTo(661.85, 1);
    expect(result?.totalRepayment).toBeCloseTo(10_661.85, 1);
  });

  it("rejects impossible calculator inputs", () => {
    expect(calculateFinance(10_000, 10_001, 6, 60)).toBeNull();
    expect(calculateFinance(10_000, 0, -1, 60)).toBeNull();
  });

  it("creates stable readable slugs", () => {
    expect(slugify("Toyota RAV4 — Limited Edition")).toBe("toyota-rav4-limited-edition");
  });

  it("creates WhatsApp links only when a number is configured", () => {
    expect(buildWhatsAppLink("+597 123-4567", "Interested in the RAV4")).toBe("https://wa.me/5971234567?text=Interested%20in%20the%20RAV4");
    expect(buildWhatsAppLink(null, "Hello")).toBeNull();
  });

  it("keeps verified contact details when an existing settings row has empty fields", () => {
    const settings = normalizeSiteSettings({ phone: null, whatsapp: "", address: null, social_links: null });
    expect(settings.whatsapp).toBe("+597 866-8777");
    expect(settings.address).toBe("HK: Kwattaweg-Tomaatstraat 495, Suriname\nWanica: Indira Ghandiweg 50, Suriname");
    expect(settings.social_links?.facebook).toBe("https://www.facebook.com/100057843361600/");
    expect(normalizeSiteSettings({ phone: "+597 866-8777" }).phone).toBe("+597 866-8777");
  });

  it("uses one set of sales terms across listings and financing", () => {
    const terms = normalizeSiteSettings({ sales_terms: {
      benefits: ["Gratis keuring"], internal_down_percent: 60,
      internal_max_months: 8, bank_down_percent: 20,
      trade_in: false, promo_text: "",
    } }).sales_terms;
    expect(terms.benefits).toEqual(["Gratis keuring"]);
    expect(internalFinancingText(terms)).toBe("60% aanbetaling · maximaal 8 maanden");
    expect(bankFinancingText(terms)).toBe("Vanaf 20% aanbetaling");
  });

  it("allows only HTTP social URLs", () => {
    expect(safeExternalUrl("https://instagram.com/bhaggoes")).toBe("https://instagram.com/bhaggoes");
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("mailto:hello@example.com")).toBeNull();
  });

  it("formats missing prices without inventing a value", () => {
    expect(formatAmount(null)).toBe("Price on request");
    expect(formatAmount(1234, "SRD")).toBe(`SRD ${new Intl.NumberFormat().format(1234)}`);
  });

  it("shows populated vehicle details without empty placeholders or demo stock numbers", () => {
    const vehicle = {
      year: 2018, mileage: 62_000, transmission: "Automatic", fuel_type: "Gasoline",
      body_type: "Hatchback", engine_capacity: null, drive_type: null,
      seats: 5, doors: 5, exterior_color: "White", interior_color: null,
      stock_number: "DEMO-FIT",
    } as Vehicle;
    expect(vehicleSpecifications(vehicle)).toEqual([
      ["Year", "2018"], ["Mileage", "62,000 km"], ["Transmission", "Automatic"],
      ["Fuel", "Gasoline"], ["Body type", "Hatchback"], ["Seats", "5"],
      ["Doors", "5"], ["Exterior", "White"],
    ]);
  });

  it("reads one dealership location per line with an optional name", () => {
    const locations = parseLocations("Showroom: Kwattaweg 1, Paramaribo\n\nLelydorp 22");
    expect(locations.map(({ name, address }) => ({ name, address }))).toEqual([
      { name: "Showroom", address: "Kwattaweg 1, Paramaribo" },
      { name: null, address: "Lelydorp 22" },
    ]);
    expect(locations[0].mapUrl).toContain(encodeURIComponent("Kwattaweg 1, Paramaribo"));
    expect(parseLocations(null)).toEqual([]);
    expect(findLocation(locations, "Kwattaweg 1, Paramaribo")?.name).toBe("Showroom");
    expect(findLocation(locations, "Old address 3")).toBeNull();
    expect(findLocation(locations, null)).toBeNull();
    expect(parseLocations("HK: Kwattaweg-Tomaatstraat 495, Suriname")[0].mapUrl).toBe("https://tr.ee/BhaggoesCarPalace-Kwattaweg495");
    expect(parseLocations("Wanica: Indira Ghandiweg 50, Suriname")[0].mapUrl).toBe("https://tr.ee/BhaggoeCarPalace-wanica50");
  });
});
