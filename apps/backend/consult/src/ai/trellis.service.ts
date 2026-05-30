import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Injectable, Logger } from "@nestjs/common";
import type {
	ExtractInvoiceInput,
	ExtractionResult,
	ILLMProvider,
	Invoice,
	Region,
} from "@trytrellis-demo/shared";
import {
	InvoiceManualFormSchema,
	InvoiceSchema,
} from "@trytrellis-demo/shared";
import { desensitizeForCnLlm } from "./desensitize.util";

const TRELLIS_TIMEOUT_MS = 30_000;

interface TryTrellisRawResponse {
	success?: boolean;
	data?: unknown;
	confidence?: number;
	error?: string;
}

const MOCK_INVOICE: Invoice = {
	supplierName: "示例科技有限公司",
	taxId: "91110000MA01234567",
	totalAmountWithTax: 1130,
	currencyCode: "CNY",
	lineItems: [
		{
			name: "云服务器租赁",
			unitPrice: 1000,
			quantity: 1,
			lineTotal: 1000,
		},
		{
			name: "技术支持",
			unitPrice: 130,
			quantity: 1,
			lineTotal: 130,
		},
	],
};

/** 本地开发 mock：INVOICE_EXTRACT_MOCK=success|manual */
class MockLlmProvider implements ILLMProvider {
	readonly name = "mock-llm";
	readonly region: Region;

	constructor(private readonly mode: "success" | "manual") {
		this.region = (process.env.REGION ?? "CN") === "GLOBAL" ? "GLOBAL" : "CN";
	}

	async extractInvoice(
		input: ExtractInvoiceInput,
	): Promise<ExtractionResult<Invoice>> {
		if (this.mode === "manual") {
			return {
				status: "manual_form",
				reason: "Mock：强制手动补录",
				formSchema: InvoiceManualFormSchema,
				partialData: { supplierName: "（部分识别）" },
				provider: this.name,
			};
		}
		if (input.rawContent.includes("invalid")) {
			throw new Error("Mock 模拟提取失败");
		}
		return {
			status: "ai",
			data: MOCK_INVOICE,
			confidence: 0.92,
			provider: this.name,
		};
	}
}

class TryTrellisGlobalProvider implements ILLMProvider {
	readonly name = "trytrellis-global";
	readonly region: Region = "GLOBAL";

	constructor(
		private readonly baseUrl: string,
		private readonly apiKey: string,
		private readonly specPath: string,
	) {}

	async extractInvoice(
		input: ExtractInvoiceInput,
	): Promise<ExtractionResult<Invoice>> {
		const spec = JSON.parse(readFileSync(this.specPath, "utf-8")) as Record<
			string,
			unknown
		>;

		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), TRELLIS_TIMEOUT_MS);

		try {
			const response = await fetch(`${this.baseUrl}/v1/extract/invoice`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${this.apiKey}`,
				},
				body: JSON.stringify({
					content: input.rawContent,
					mimeType: input.mimeType,
					locale: input.locale ?? "zh-CN",
					schema: spec,
				}),
				signal: controller.signal,
			});

			if (!response.ok) {
				throw new Error(
					`TryTrellis HTTP ${response.status}: ${response.statusText}`,
				);
			}

			const payload = (await response.json()) as TryTrellisRawResponse;
			if (!payload.success || payload.data === undefined) {
				throw new Error(payload.error ?? "TryTrellis 返回 success=false");
			}

			const parsed = InvoiceSchema.safeParse(payload.data);
			if (!parsed.success) {
				throw new Error(`TryTrellis 数据结构校验失败: ${parsed.error.message}`);
			}

			return {
				status: "ai",
				data: parsed.data,
				confidence: payload.confidence,
				provider: this.name,
			};
		} finally {
			clearTimeout(timer);
		}
	}
}

class CnCompliantLlmProvider implements ILLMProvider {
	readonly name = "cn-compliant-llm";
	readonly region: Region = "CN";

	constructor(
		private readonly baseUrl: string,
		private readonly apiKey: string,
		private readonly model: string,
	) {}

	async extractInvoice(
		input: ExtractInvoiceInput,
	): Promise<ExtractionResult<Invoice>> {
		const sanitized = desensitizeForCnLlm(input.rawContent);

		const response = await fetch(`${this.baseUrl}/chat/completions`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${this.apiKey}`,
			},
			body: JSON.stringify({
				model: this.model,
				messages: [
					{
						role: "system",
						content:
							"你是企业报销发票结构化提取助手。仅输出 JSON，字段必须符合 trellis-invoice-spec。",
					},
					{ role: "user", content: sanitized },
				],
				response_format: { type: "json_object" },
			}),
			signal: AbortSignal.timeout(TRELLIS_TIMEOUT_MS),
		});

		if (!response.ok) {
			throw new Error(`CN LLM HTTP ${response.status}: ${response.statusText}`);
		}

		const body = (await response.json()) as {
			choices?: Array<{ message?: { content?: string } }>;
		};
		const content = body.choices?.[0]?.message?.content;
		if (!content) {
			throw new Error("CN LLM 返回空 content");
		}

		const json = JSON.parse(content) as unknown;
		const parsed = InvoiceSchema.safeParse(json);
		if (!parsed.success) {
			throw new Error(`CN LLM JSON 校验失败: ${parsed.error.message}`);
		}

		return {
			status: "ai",
			data: parsed.data,
			provider: this.name,
		};
	}
}

function resolveRegion(): Region {
	const raw = (process.env.REGION ?? "CN").toUpperCase();
	return raw === "GLOBAL" ? "GLOBAL" : "CN";
}

function createLlmProvider(region: Region): ILLMProvider {
	const mockMode = process.env.INVOICE_EXTRACT_MOCK;
	if (mockMode === "success" || mockMode === "manual") {
		return new MockLlmProvider(mockMode);
	}

	if (region === "GLOBAL") {
		return new TryTrellisGlobalProvider(
			process.env.TRELLIS_BASE_URL ?? "https://api.trytrellis.example/v1",
			process.env.TRELLIS_API_KEY ?? "",
			process.env.TRELLIS_INVOICE_SPEC_PATH ??
				join(process.cwd(), "trellis-invoice-spec.json"),
		);
	}

	return new CnCompliantLlmProvider(
		process.env.CN_LLM_BASE_URL ?? "https://llm.internal.example/v1",
		process.env.CN_LLM_API_KEY ?? "",
		process.env.CN_LLM_MODEL ?? "qwen-max",
	);
}

function buildManualFormFallback(
	reason: string,
	provider: string,
	partialData?: Partial<Invoice>,
): ExtractionResult<Invoice> {
	return {
		status: "manual_form",
		reason,
		formSchema: InvoiceManualFormSchema,
		partialData,
		provider,
	};
}

@Injectable()
export class TrellisService {
	private readonly logger = new Logger(TrellisService.name);
	private readonly llm: ILLMProvider;

	constructor(llm?: ILLMProvider) {
		this.llm = llm ?? createLlmProvider(resolveRegion());
		this.logger.log(
			`TrellisService region=${this.llm.region} provider=${this.llm.name}`,
		);
	}

	static withProvider(provider: ILLMProvider): TrellisService {
		return new TrellisService(provider);
	}

	get activeProvider(): string {
		return this.llm.name;
	}

	get activeRegion(): Region {
		return this.llm.region;
	}

	async extractInvoice(
		input: ExtractInvoiceInput,
	): Promise<ExtractionResult<Invoice>> {
		try {
			const result = await this.llm.extractInvoice(input);
			if (result.status === "ai") {
				const revalidated = InvoiceSchema.safeParse(result.data);
				if (!revalidated.success) {
					this.logger.warn(`二次 Zod 拦截失败: ${revalidated.error.message}`);
					return buildManualFormFallback(
						"AI 提取结果未通过服务端二次校验，请手动补录",
						this.llm.name,
						result.data as Partial<Invoice>,
					);
				}
				return { ...result, data: revalidated.data };
			}
			return result;
		} catch (error) {
			const message = error instanceof Error ? error.message : "未知提取错误";
			const isTimeout =
				error instanceof Error &&
				(error.name === "AbortError" || message.includes("timeout"));

			this.logger.error(`extractInvoice 降级: ${message}`);

			return buildManualFormFallback(
				isTimeout ? "AI 提取超时，已切换为手动录入" : `AI 提取失败：${message}`,
				this.llm.name,
			);
		}
	}
}
