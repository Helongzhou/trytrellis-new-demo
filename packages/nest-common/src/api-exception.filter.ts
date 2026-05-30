import {
	type ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus,
	Logger,
} from "@nestjs/common";
import type { Response } from "express";

export interface ApiErrorBody {
	success: false;
	code: string;
	message: string;
	details?: unknown;
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
	private readonly logger = new Logger(ApiExceptionFilter.name);

	catch(exception: unknown, host: ArgumentsHost): void {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();

		if (exception instanceof HttpException) {
			const status = exception.getStatus();
			const body = exception.getResponse();
			const message =
				typeof body === "string"
					? body
					: ((body as { message?: string | string[] }).message ??
						exception.message);

			response.status(status).json({
				success: false,
				code: HttpStatus[status] ?? "HTTP_ERROR",
				message: Array.isArray(message) ? message.join("; ") : message,
				details: typeof body === "object" ? body : undefined,
			} satisfies ApiErrorBody);
			return;
		}

		this.logger.error(
			exception instanceof Error ? exception.stack : String(exception),
		);

		response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
			success: false,
			code: "INTERNAL_ERROR",
			message: "服务器内部错误",
		} satisfies ApiErrorBody);
	}
}
