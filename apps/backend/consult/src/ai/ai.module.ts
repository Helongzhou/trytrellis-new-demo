import { Module } from "@nestjs/common";
import { InvoiceController } from "./invoice.controller";
import { TrellisService } from "./trellis.service";

@Module({
	controllers: [InvoiceController],
	providers: [TrellisService],
	exports: [TrellisService],
})
export class AiModule {}
