export type AiMessageRole = "system" | "user" | "assistant";

export interface AiMessage {
	role: AiMessageRole;
	content: string;
}

export interface ChatCompletionRequest {
	messages: AiMessage[];
	model?: string;
	region?: "CN" | "GLOBAL";
	stream?: boolean;
}

export interface ChatCompletionResponse {
	content: string;
	model: string;
	provider: string;
}

export interface ChatStreamChunk {
	delta: string;
	done: boolean;
}

export interface AiProviderConfig {
	/** `parent-company` | `mock` */
	provider: string;
	/** Base URL for parent company AI gateway, e.g. https://ai.internal.example.com/v1 */
	baseUrl?: string;
	apiKey?: string;
	defaultModel?: string;
	timeoutMs?: number;
}

export interface AiProvider {
	readonly name: string;
	complete(request: ChatCompletionRequest): Promise<ChatCompletionResponse>;
	stream(request: ChatCompletionRequest): AsyncIterable<ChatStreamChunk>;
}
