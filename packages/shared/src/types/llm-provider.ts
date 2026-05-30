import type { Invoice } from "../schemas/invoice";
import type { ExtractionResult } from "./extraction-result";

export type Region = "CN" | "GLOBAL";

export interface ExtractInvoiceInput {
	/** 原始 OCR 文本、用户粘贴内容或 base64 文档引用 */
	rawContent: string;
	/** 可选：上传文件的 MIME，供 TryTrellis 路由 */
	mimeType?: string;
	locale?: "zh-CN" | "en-US";
}

/**
 * 业务层唯一允许的 LLM / TryTrellis 抽象。
 * 禁止在 Controller / Service 中直接 import OpenAI、DeepSeek 等 SDK。
 */
export interface ILLMProvider {
	readonly name: string;
	readonly region: Region;

	extractInvoice(
		input: ExtractInvoiceInput,
	): Promise<ExtractionResult<Invoice>>;
}
