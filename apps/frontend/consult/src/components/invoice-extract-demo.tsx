"use client";

import {
	type ExtractInvoiceResponse,
	type Invoice,
} from "@trytrellis-demo/contracts-consult";
import { AiConfirmPanel, InvoiceManualForm } from "@trytrellis-demo/ui";
import { PRODUCTS } from "@trytrellis-demo/utils";
import { useState } from "react";

const API_URL =
	process.env.NEXT_PUBLIC_API_URL ??
	`http://localhost:${PRODUCTS.consult.apiPort}`;

export function InvoiceExtractDemo() {
	const [rawContent, setRawContent] = useState(
		"示例发票 OCR 文本…（开发环境请设置 INVOICE_EXTRACT_MOCK=success）",
	);
	const [loading, setLoading] = useState(false);
	const [response, setResponse] = useState<ExtractInvoiceResponse | null>(null);
	const [submitted, setSubmitted] = useState<Invoice | null>(null);
	const [forceManual, setForceManual] = useState(false);

	async function handleExtract() {
		setLoading(true);
		setSubmitted(null);
		setForceManual(false);
		try {
			const res = await fetch(`${API_URL}/ai/extract-invoice`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ rawContent, locale: "zh-CN" }),
			});
			if (!res.ok) {
				const err = await res.text();
				setResponse({
					status: "manual_form",
					reason: `API ${res.status}: ${err}`,
					provider: "client",
				});
				return;
			}
			const data = (await res.json()) as ExtractInvoiceResponse;
			setResponse(data);
		} catch (e) {
			setResponse({
				status: "manual_form",
				reason: e instanceof Error ? e.message : "网络错误",
				provider: "client",
			});
		} finally {
			setLoading(false);
		}
	}

	return (
		<section style={{ marginTop: "2rem" }}>
			<h2>发票 AI 提取（ExtractionResult 双 UI）</h2>
			<p style={{ color: "#64748b", fontSize: "0.875rem" }}>
				<code>ai</code> → 确认面板 · <code>manual_form</code> → Zod 手动表单
			</p>
			<textarea
				value={rawContent}
				onChange={(e) => setRawContent(e.target.value)}
				rows={4}
				style={{ width: "100%", marginTop: "0.5rem", fontFamily: "inherit" }}
			/>
			<button
				type="button"
				onClick={handleExtract}
				disabled={loading}
				style={{ marginTop: "0.5rem" }}
			>
				{loading ? "提取中…" : "调用 /ai/extract-invoice"}
			</button>

			{submitted && (
				<p style={{ color: "#16a34a", marginTop: "1rem" }}>
					已提交：{submitted.supplierName} · ¥{submitted.totalAmountWithTax}
				</p>
			)}

			{response && !submitted && (
				<div style={{ marginTop: "1rem" }}>
					{response.status === "ai" && !forceManual ? (
						<AiConfirmPanel
							title="AI 提取成功 — 请确认"
							data={response.data}
							provider={response.provider}
							confidence={response.confidence}
							onConfirm={() => setSubmitted(response.data)}
							onReject={() => setForceManual(true)}
						/>
					) : (
						<InvoiceManualForm
							reason={
								response.status === "manual_form"
									? response.reason
									: "用户选择手动修改"
							}
							defaultValues={
								response.status === "ai"
									? response.data
									: response.status === "manual_form"
										? response.partialData
										: undefined
							}
							onSubmit={(values) => setSubmitted(values)}
						/>
					)}
				</div>
			)}
		</section>
	);
}
