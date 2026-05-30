import { describe, expect, it } from "vitest";

import { InvoiceSchema } from "./invoice";

describe("InvoiceSchema", () => {
	const valid = {
		supplierName: "测试供应商有限公司",
		taxId: "91110000MA01234567",
		totalAmountWithTax: 1130,
		currencyCode: "CNY",
		lineItems: [
			{ name: "服务费", unitPrice: 1000, quantity: 1, lineTotal: 1000 },
			{ name: "税费", unitPrice: 130, quantity: 1, lineTotal: 130 },
		],
	};

	it("accepts valid invoice", () => {
		expect(InvoiceSchema.safeParse(valid).success).toBe(true);
	});

	it("rejects when line totals do not sum to total", () => {
		const bad = {
			...valid,
			totalAmountWithTax: 999,
		};
		const result = InvoiceSchema.safeParse(bad);
		expect(result.success).toBe(false);
	});

	it("rejects invalid tax id length", () => {
		const result = InvoiceSchema.safeParse({ ...valid, taxId: "123" });
		expect(result.success).toBe(false);
	});

	it("rejects when line arithmetic is wrong", () => {
		const bad = {
			...valid,
			lineItems: [
				{ name: "服务费", unitPrice: 100, quantity: 2, lineTotal: 999 },
			],
			totalAmountWithTax: 999,
		};
		expect(InvoiceSchema.safeParse(bad).success).toBe(false);
	});
});
