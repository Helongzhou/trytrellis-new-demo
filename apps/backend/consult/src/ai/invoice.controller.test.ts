import { Test, type TestingModule } from "@nestjs/testing";
import type { ExtractionResult, Invoice } from "@trytrellis-demo/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { InvoiceController } from "./invoice.controller";
import { TrellisService } from "./trellis.service";

describe("InvoiceController", () => {
	let controller: InvoiceController;
	const extractInvoice = vi.fn(
		async (_input: { rawContent: string }) => ({}) as ExtractionResult<Invoice>,
	);

	beforeEach(async () => {
		extractInvoice.mockReset();
		const module: TestingModule = await Test.createTestingModule({
			controllers: [InvoiceController],
			providers: [
				{
					provide: TrellisService,
					useValue: { extractInvoice },
				},
			],
		}).compile();

		controller = module.get(InvoiceController);
	});

	it("returns 400 shape on invalid body", async () => {
		await expect(controller.extractInvoice({})).rejects.toMatchObject({
			response: { message: "请求参数校验失败" },
		});
	});

	it("returns api response without formSchema", async () => {
		extractInvoice.mockResolvedValue({
			status: "ai",
			data: {
				supplierName: "A",
				taxId: "91110000MA01234567",
				totalAmountWithTax: 100,
				currencyCode: "CNY",
				lineItems: [{ name: "x", unitPrice: 100, quantity: 1, lineTotal: 100 }],
			},
			provider: "mock",
		});

		const result = await controller.extractInvoice({
			rawContent: "invoice text",
		});

		expect(result.status).toBe("ai");
		expect(result).not.toHaveProperty("formSchema");
	});
});
