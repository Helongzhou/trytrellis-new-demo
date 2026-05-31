import { Module } from "@nestjs/common";
import { CreatorModule } from "./creator/creator.module";
import { HealthModule } from "./health/health.module";
import { InfrastructureModule } from "./infrastructure/infrastructure.module";

@Module({
	imports: [InfrastructureModule, HealthModule, CreatorModule],
})
export class AppModule {}
