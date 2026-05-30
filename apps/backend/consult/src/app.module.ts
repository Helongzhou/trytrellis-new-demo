import { Module } from "@nestjs/common";
import { AiModule } from "./ai/ai.module";
import { HealthModule } from "./health/health.module";
import { InfrastructureModule } from "./infrastructure/infrastructure.module";

@Module({
	imports: [InfrastructureModule, HealthModule, AiModule],
})
export class AppModule {}
