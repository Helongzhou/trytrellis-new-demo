import type {
	AiProvider,
	ChatCompletionRequest,
	ChatCompletionResponse,
	ChatStreamChunk,
} from "./types";

/**
 * HTTP adapter for the parent company's AI gateway.
 * Expects an OpenAI-compatible chat/completions API.
 * Adjust paths in `complete()` / `stream()` when the real API spec is known.
 */
export class ParentCompanyAiProvider implements AiProvider {
	readonly name = "parent-company";

	constructor(
		private readonly baseUrl: string,
		private readonly apiKey: string,
		private readonly defaultModel: string,
		private readonly timeoutMs = 60_000,
	) {}

	async complete(
		request: ChatCompletionRequest,
	): Promise<ChatCompletionResponse> {
		const model = request.model ?? this.defaultModel;
		const response = await this.fetchJson("/chat/completions", {
			model,
			messages: request.messages,
			stream: false,
			...(request.region ? { region: request.region } : {}),
		});

		const content =
			typeof response === "object" &&
			response !== null &&
			"choices" in response &&
			Array.isArray(response.choices) &&
			response.choices[0]?.message?.content
				? String(response.choices[0].message.content)
				: "";

		return {
			content,
			model,
			provider: this.name,
		};
	}

	async *stream(
		request: ChatCompletionRequest,
	): AsyncIterable<ChatStreamChunk> {
		const model = request.model ?? this.defaultModel;
		const response = await fetch(`${this.baseUrl}/chat/completions`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${this.apiKey}`,
			},
			body: JSON.stringify({
				model,
				messages: request.messages,
				stream: true,
				...(request.region ? { region: request.region } : {}),
			}),
			signal: AbortSignal.timeout(this.timeoutMs),
		});

		if (!response.ok || !response.body) {
			throw new Error(
				`Parent company AI stream failed: ${response.status} ${response.statusText}`,
			);
		}

		const reader = response.body.getReader();
		const decoder = new TextDecoder();
		let buffer = "";

		try {
			while (true) {
				const { done, value } = await reader.read();
				if (done) {
					break;
				}
				buffer += decoder.decode(value, { stream: true });
				const lines = buffer.split("\n");
				buffer = lines.pop() ?? "";

				for (const line of lines) {
					const trimmed = line.trim();
					if (!trimmed.startsWith("data:")) {
						continue;
					}
					const data = trimmed.slice(5).trim();
					if (data === "[DONE]") {
						yield { delta: "", done: true };
						return;
					}
					try {
						const parsed = JSON.parse(data) as {
							choices?: Array<{ delta?: { content?: string } }>;
						};
						const delta = parsed.choices?.[0]?.delta?.content ?? "";
						if (delta) {
							yield { delta, done: false };
						}
					} catch {
						// skip malformed SSE chunks
					}
				}
			}
			yield { delta: "", done: true };
		} finally {
			reader.releaseLock();
		}
	}

	private async fetchJson(path: string, body: unknown): Promise<unknown> {
		const response = await fetch(`${this.baseUrl}${path}`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${this.apiKey}`,
			},
			body: JSON.stringify(body),
			signal: AbortSignal.timeout(this.timeoutMs),
		});

		if (!response.ok) {
			throw new Error(
				`Parent company AI request failed: ${response.status} ${response.statusText}`,
			);
		}

		return response.json();
	}
}
