import type { z } from "zod";

/** AI 提取成功 */
export type ExtractionSuccess<T> = {
	status: "ai";
	data: T;
	confidence?: number;
	provider: string;
};

/** 降级为手动补录表单 */
export type ExtractionManualForm<T> = {
	status: "manual_form";
	reason: string;
	formSchema: z.ZodType<T>;
	partialData?: Partial<T>;
	provider: string;
};

/** 全栈统一的 AI 提取结果（Result Pattern） */
export type ExtractionResult<T> =
	| ExtractionSuccess<T>
	| ExtractionManualForm<T>;

export function isAiExtraction<T>(
	result: ExtractionResult<T>,
): result is ExtractionSuccess<T> {
	return result.status === "ai";
}

export function isManualFormExtraction<T>(
	result: ExtractionResult<T>,
): result is ExtractionManualForm<T> {
	return result.status === "manual_form";
}
