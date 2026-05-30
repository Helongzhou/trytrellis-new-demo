"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	type ExtractInvoiceResponse,
	type Invoice,
	InvoiceManualFormSchema,
} from "@trytrellis-demo/contracts-consult";
import { PRODUCTS } from "@trytrellis-demo/utils";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

const API_URL =
	process.env.NEXT_PUBLIC_API_URL ??
	`http://localhost:${PRODUCTS.consult.apiPort}`;

type ManualFormValues = z.infer<typeof InvoiceManualFormSchema>;

const emptyLineItem = {
	name: "",
	unitPrice: 0,
	quantity: 1,
	lineTotal: 0,
};

function AiConfirmPanel({
	data,
	provider,
	confidence,
	onConfirm,
	onReject,
}: {
	data: Invoice;
	provider: string;
	confidence?: number;
	onConfirm: () => void;
	onReject: () => void;
}) {
	return (
		<div
			style={{
				border: "1px solid #22c55e",
				borderRadius: "8px",
				padding: "1rem",
				background: "#f0fdf4",
			}}
		>
			<h3>AI 提取成功 — 请确认</h3>
			<p style={{ color: "#64748b", fontSize: "0.875rem" }}>
				Provider: {provider}
				{confidence !== undefined
					? ` · 置信度 ${(confidence * 100).toFixed(0)}%`
					: ""}
			</p>
			<pre
				style={{
					background: "#fff",
					padding: "0.75rem",
					borderRadius: "6px",
					overflow: "auto",
					fontSize: "0.8125rem",
				}}
			>
				{JSON.stringify(data, null, 2)}
			</pre>
			<div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
				<button type="button" onClick={onConfirm}>
					确认提交
				</button>
				<button type="button" onClick={onReject}>
					不对，手动修改
				</button>
			</div>
		</div>
	);
}

function ManualFormPanel({
	reason,
	defaultValues,
	onSubmit,
}: {
	reason: string;
	defaultValues?: Partial<ManualFormValues>;
	onSubmit: (values: ManualFormValues) => void;
}) {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ManualFormValues>({
		resolver: zodResolver(InvoiceManualFormSchema),
		defaultValues: {
			supplierName: defaultValues?.supplierName ?? "",
			taxId: defaultValues?.taxId ?? "",
			totalAmountWithTax: defaultValues?.totalAmountWithTax ?? 0,
			currencyCode: defaultValues?.currencyCode ?? "CNY",
			lineItems: defaultValues?.lineItems ?? [emptyLineItem],
			financialNotes: defaultValues?.financialNotes ?? "",
			handlerName: defaultValues?.handlerName ?? "",
		},
	});

	return (
		<div
			style={{
				border: "1px solid #f59e0b",
				borderRadius: "8px",
				padding: "1rem",
				background: "#fffbeb",
			}}
		>
			<h3>手动补录发票</h3>
			<p style={{ color: "#92400e", fontSize: "0.875rem" }}>{reason}</p>
			<form
				onSubmit={handleSubmit(onSubmit)}
				style={{ display: "grid", gap: "0.75rem" }}
			>
				<label>
					供应商名称
					<input
						{...register("supplierName")}
						style={{ display: "block", width: "100%" }}
					/>
					{errors.supplierName && (
						<span style={{ color: "crimson" }}>
							{errors.supplierName.message}
						</span>
					)}
				</label>
				<label>
					税号（18 位）
					<input
						{...register("taxId")}
						style={{ display: "block", width: "100%" }}
					/>
					{errors.taxId && (
						<span style={{ color: "crimson" }}>{errors.taxId.message}</span>
					)}
				</label>
				<label>
					含税总金额
					<input
						type="number"
						step="0.01"
						{...register("totalAmountWithTax", { valueAsNumber: true })}
						style={{ display: "block", width: "100%" }}
					/>
				</label>
				<label>
					货币
					<input
						{...register("currencyCode")}
						style={{ display: "block", width: "100%" }}
					/>
				</label>
				<fieldset>
					<legend>商品明细（首行）</legend>
					<input placeholder="名称" {...register("lineItems.0.name")} />
					<input
						type="number"
						placeholder="单价"
						{...register("lineItems.0.unitPrice", { valueAsNumber: true })}
					/>
					<input
						type="number"
						placeholder="数量"
						{...register("lineItems.0.quantity", { valueAsNumber: true })}
					/>
					<input
						type="number"
						placeholder="行总计"
						{...register("lineItems.0.lineTotal", { valueAsNumber: true })}
					/>
				</fieldset>
				<button type="submit">提交补录</button>
			</form>
		</div>
	);
}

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
							data={response.data}
							provider={response.provider}
							confidence={response.confidence}
							onConfirm={() => setSubmitted(response.data)}
							onReject={() => setForceManual(true)}
						/>
					) : (
						<ManualFormPanel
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
