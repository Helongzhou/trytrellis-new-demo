export {
	type ExtractInvoiceRequest,
	type ExtractInvoiceResponse,
	extractInvoiceRequestSchema,
	extractInvoiceResponseSchema,
} from "./schemas/extract-invoice-api";
export {
	type HealthChecks,
	type HealthResponse,
	healthChecksSchema,
	healthResponseSchema,
} from "./schemas/health";
export {
	CurrencyCodeSchema,
	type Invoice,
	type InvoiceLineItem,
	InvoiceLineItemSchema,
	InvoiceManualFormSchema,
	InvoiceSchema,
	TaxIdSchema,
} from "./schemas/invoice";
export { type UserRole, userRoleSchema } from "./schemas/mcn";
export {
	type ExtractionManualForm,
	type ExtractionResult,
	type ExtractionSuccess,
	isAiExtraction,
	isManualFormExtraction,
} from "./types/extraction-result";
export type {
	ExtractInvoiceInput,
	ILLMProvider,
	Region,
} from "./types/llm-provider";

/** 将服务端 ExtractionResult 转为 HTTP 响应（剥离 formSchema） */
export function toExtractInvoiceResponse(
	result: import("./types/extraction-result").ExtractionResult<
		import("./schemas/invoice").Invoice
	>,
): import("./schemas/extract-invoice-api").ExtractInvoiceResponse {
	if (result.status === "ai") {
		return {
			status: "ai",
			data: result.data,
			confidence: result.confidence,
			provider: result.provider,
		};
	}
	return {
		status: "manual_form",
		reason: result.reason,
		partialData: result.partialData,
		provider: result.provider,
	};
}
