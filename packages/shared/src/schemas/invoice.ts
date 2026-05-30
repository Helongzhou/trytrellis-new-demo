import { z } from "zod";

/** ISO 4217 三位货币代码 */
export const CurrencyCodeSchema = z
	.string()
	.length(3, "货币代码必须为 3 位 ISO 4217")
	.regex(/^[A-Z]{3}$/, "货币代码必须为大写字母，如 CNY、USD");

/** 中国大陆统一社会信用代码 / 纳税人识别号（18 位） */
export const TaxIdSchema = z
	.string()
	.length(18, "税号必须为 18 位")
	.regex(/^[0-9A-Z]{18}$/, "税号仅允许数字与大写字母");

export const InvoiceLineItemSchema = z.object({
	/** 商品或服务名称 */
	name: z.string().min(1, "明细名称不能为空").max(200, "明细名称过长"),
	/** 单价（含税或未税由业务约定；此处为数值本身） */
	unitPrice: z
		.number({ invalid_type_error: "单价必须为数字" })
		.nonnegative("单价不能为负"),
	/** 数量 */
	quantity: z
		.number({ invalid_type_error: "数量必须为数字" })
		.positive("数量必须大于 0"),
	/** 行总计 = 单价 × 数量（允许分位误差由 refine 统一校验） */
	lineTotal: z
		.number({ invalid_type_error: "行总计必须为数字" })
		.nonnegative("行总计不能为负"),
});

export const InvoiceSchema = z
	.object({
		/** 供应商 / 销方名称 */
		supplierName: z
			.string()
			.min(1, "供应商名称不能为空")
			.max(120, "供应商名称过长"),
		/** 18 位税号 */
		taxId: TaxIdSchema,
		/** 含税总金额 */
		totalAmountWithTax: z
			.number({ invalid_type_error: "含税总金额必须为数字" })
			.nonnegative("含税总金额不能为负"),
		/** 货币代码，如 CNY */
		currencyCode: CurrencyCodeSchema,
		/** 商品明细 */
		lineItems: z
			.array(InvoiceLineItemSchema)
			.min(1, "至少需要一条商品明细")
			.max(500, "明细行数过多"),
		/**
		 * @encrypted — 落库前须 AES-GCM 加密；TryTrellis 提取后仅内存明文，禁止写入日志
		 * 财务备注、内部说明等敏感文本
		 */
		financialNotes: z.string().max(2000).optional(),
		/**
		 * @encrypted — 落库前须脱敏/加密；对外 API 响应默认掩码
		 * 经办人姓名或工号
		 */
		handlerName: z.string().max(64).optional(),
	})
	.superRefine((invoice, ctx) => {
		const sumLineTotals = invoice.lineItems.reduce(
			(acc, item) => acc + item.lineTotal,
			0,
		);
		const epsilon = 0.01;
		if (Math.abs(sumLineTotals - invoice.totalAmountWithTax) > epsilon) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: `商品行总计之和 (${sumLineTotals.toFixed(2)}) 必须等于发票含税总金额 (${invoice.totalAmountWithTax.toFixed(2)})`,
				path: ["totalAmountWithTax"],
			});
		}

		for (let i = 0; i < invoice.lineItems.length; i++) {
			const item = invoice.lineItems[i];
			const expected = item.unitPrice * item.quantity;
			if (Math.abs(expected - item.lineTotal) > epsilon) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: `第 ${i + 1} 行：单价 × 数量 (${expected.toFixed(2)}) 必须等于行总计 (${item.lineTotal.toFixed(2)})`,
					path: ["lineItems", i, "lineTotal"],
				});
			}
		}
	});

export type Invoice = z.infer<typeof InvoiceSchema>;
export type InvoiceLineItem = z.infer<typeof InvoiceLineItemSchema>;

/** 手动补录表单 Schema（与 AI 成功路径完全一致，保证 Single Source of Truth） */
export const InvoiceManualFormSchema = InvoiceSchema;
