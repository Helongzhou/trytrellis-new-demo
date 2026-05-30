"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type Invoice, InvoiceManualFormSchema } from "@trytrellis-demo/shared";
import { useForm } from "react-hook-form";
import type { z } from "zod";

export type InvoiceManualFormValues = z.infer<typeof InvoiceManualFormSchema>;

const emptyLineItem = {
	name: "",
	unitPrice: 0,
	quantity: 1,
	lineTotal: 0,
};

export type InvoiceManualFormProps = {
	reason: string;
	defaultValues?: Partial<InvoiceManualFormValues>;
	onSubmit: (values: Invoice) => void;
};

export function InvoiceManualForm({
	reason,
	defaultValues,
	onSubmit,
}: InvoiceManualFormProps) {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<InvoiceManualFormValues>({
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
			<h3>手动补录</h3>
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
