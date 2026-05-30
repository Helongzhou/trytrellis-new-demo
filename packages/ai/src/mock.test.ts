import { describe, expect, it } from "vitest";
import { MockAiProvider } from "./mock";

describe("MockAiProvider", () => {
	it("complete includes last user message", async () => {
		const ai = new MockAiProvider();
		const result = await ai.complete({
			messages: [{ role: "user", content: "headache" }],
		});
		expect(result.content).toContain("headache");
		expect(result.provider).toBe("mock");
	});

	it("stream yields chunks", async () => {
		const ai = new MockAiProvider();
		const chunks: string[] = [];
		for await (const chunk of ai.stream({
			messages: [{ role: "user", content: "hi" }],
		})) {
			if (chunk.delta) chunks.push(chunk.delta);
		}
		expect(chunks.length).toBeGreaterThan(0);
	});
});
