import type {
	ExtractionResult,
	ILLMProvider,
	Invoice,
} from "@trytrellis-demo/shared";
import {
	InvoiceManualFormSchema,
	InvoiceSchema,
} from "@trytrellis-demo/shared";
import { describe, expect, it } from "vitest";

import { TrellisService } from "./trellis.service";

class SuccessProvider implements ILLMProvider {
	readonly name = "test-success";
	readonly region = "CN" as const;

	async extractInvoice(): Promise<ExtractionResult<Invoice>> {
		return {
			status: "ai",
			data: {
				supplierName: "测试公司",
				taxId: "91110000MA01234567",
				totalAmountWithTax: 100,
				currencyCode: "CNY",
				lineItems: [
					{ name: "项", unitPrice: 100, quantity: 1, lineTotal: 100 },
				],
			},
			provider: this.name,
		};
	}
}

class FailProvider implements ILLMProvider {
	readonly name = "test-fail";
	readonly region = "CN" as const;

	async extractInvoice(): Promise<ExtractionResult<Invoice>> {
		throw new Error("upstream down");
	}
}

class InvalidDataProvider implements ILLMProvider {
	readonly name = "test-invalid";
	readonly region = "CN" as const;

	async extractInvoice(): Promise<ExtractionResult<Invoice>> {
		return {
			status: "ai",
			data: {
				supplierName: "x",
				taxId: "bad",
				totalAmountWithTax: 1,
				currencyCode: "CNY",
				lineItems: [],
			} as Invoice,
			provider: this.name,
		};
	}
}

describe("TrellisService", () => {
	it("returns ai result when provider succeeds and data validates", async () => {
		const svc = TrellisService.withProvider(new SuccessProvider());
		const result = await svc.extractInvoice({ rawContent: "test" });
		expect(result.status).toBe("ai");
		if (result.status === "ai") {
			expect(result.data.supplierName).toBe("测试公司");
		}
	});

	it("degrades to manual_form on provider error", async () => {
		const svc = TrellisService.withProvider(new FailProvider());
		const result = await svc.extractInvoice({ rawContent: "test" });
		expect(result.status).toBe("manual_form");
		if (result.status === "manual_form") {
			expect(result.formSchema).toBe(InvoiceManualFormSchema);
			expect(result.reason).toContain("upstream down");
		}
	});

	it("degrades when ai data fails second zod pass", async () => {
		const svc = TrellisService.withProvider(new InvalidDataProvider());
		const result = await svc.extractInvoice({ rawContent: "test" });
		expect(result.status).toBe("manual_form");
		if (result.status === "manual_form") {
			expect(result.reason).toContain("二次校验");
		}
	});
});

describe("InvoiceSchema integration", () => {
	it("validates success provider payload", async () => {
		const svc = TrellisService.withProvider(new SuccessProvider());
		const result = await svc.extractInvoice({ rawContent: "x" });
		if (result.status === "ai") {
			expect(InvoiceSchema.safeParse(result.data).success).toBe(true);
		}
	});
});
