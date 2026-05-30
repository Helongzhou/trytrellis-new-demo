/**
 * Consult API 契约层 — 全部 Zod Schema 从 @trytrellis-demo/shared  re-export。
 * 禁止在此重复定义业务 Schema。
 */
export {
	CurrencyCodeSchema,
	type ExtractInvoiceRequest,
	type ExtractInvoiceResponse,
	type ExtractionManualForm,
	type ExtractionResult,
	type ExtractionSuccess,
	extractInvoiceRequestSchema,
	extractInvoiceResponseSchema,
	type HealthChecks,
	type HealthResponse,
	healthChecksSchema,
	healthResponseSchema,
	type Invoice,
	type InvoiceLineItem,
	InvoiceLineItemSchema,
	InvoiceManualFormSchema,
	InvoiceSchema,
	isAiExtraction,
	isManualFormExtraction,
	TaxIdSchema,
	toExtractInvoiceResponse,
} from "@trytrellis-demo/shared";
