import { z } from "zod";

import { InvoiceLineItemSchema, InvoiceSchema } from "./invoice";

/** POST /ai/extract-invoice 请求体 */
export const extractInvoiceRequestSchema = z.object({
	rawContent: z.string().min(1, "请提供发票 OCR 文本或粘贴内容"),
	mimeType: z.string().optional(),
	locale: z.enum(["zh-CN", "en-US"]).optional(),
});

export type ExtractInvoiceRequest = z.infer<typeof extractInvoiceRequestSchema>;

const extractInvoiceSuccessSchema = z.object({
	status: z.literal("ai"),
	data: InvoiceSchema,
	confidence: z.number().min(0).max(1).optional(),
	provider: z.string(),
});

const extractInvoiceManualSchema = z.object({
	status: z.literal("manual_form"),
	reason: z.string(),
	partialData: z
		.object({
			supplierName: z.string().optional(),
			taxId: z.string().optional(),
			totalAmountWithTax: z.number().optional(),
			currencyCode: z.string().optional(),
			lineItems: z.array(InvoiceLineItemSchema).optional(),
			financialNotes: z.string().optional(),
			handlerName: z.string().optional(),
		})
		.optional(),
	provider: z.string(),
});

/** HTTP 响应（不含 Zod formSchema — 前端从 shared/contracts 同源导入） */
export const extractInvoiceResponseSchema = z.discriminatedUnion("status", [
	extractInvoiceSuccessSchema,
	extractInvoiceManualSchema,
]);

export type ExtractInvoiceResponse = z.infer<
	typeof extractInvoiceResponseSchema
>;
