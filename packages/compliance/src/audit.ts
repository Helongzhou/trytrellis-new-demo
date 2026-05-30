import { consultAuditLogs, type Database } from "@trytrellis-demo/database";
import type { AuditEvent, AuditRecorder } from "./types";

export function createConsultAuditRecorder(db: Database): AuditRecorder {
	return {
		async record(event: AuditEvent): Promise<void> {
			await db.insert(consultAuditLogs).values({
				sessionId: event.sessionId,
				userId: event.userId,
				eventType: event.eventType,
				payload: JSON.stringify(event.payload),
			});
		},
	};
}
