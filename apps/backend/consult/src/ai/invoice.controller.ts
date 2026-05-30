import {
	BadRequestException,
	Body,
	Controller,
	Inject,
	Post,
} from "@nestjs/common";
import {
	extractInvoiceRequestSchema,
	toExtractInvoiceResponse,
} from "@trytrellis-demo/shared";
import { TrellisService } from "./trellis.service";

@Controller("ai")
export class InvoiceController {
	constructor(
		@Inject(TrellisService) private readonly trellisService: TrellisService,
	) {}

	@Post("extract-invoice")
	async extractInvoice(@Body() body: unknown) {
		const parsed = extractInvoiceRequestSchema.safeParse(body);
		if (!parsed.success) {
			throw new BadRequestException({
				message: "请求参数校验失败",
				errors: parsed.error.flatten(),
			});
		}

		const result = await this.trellisService.extractInvoice(parsed.data);
		return toExtractInvoiceResponse(result);
	}
}
