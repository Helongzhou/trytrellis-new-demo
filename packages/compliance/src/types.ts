export type AuditEventType =
	| "session_started"
	| "user_message"
	| "ai_response"
	| "disclaimer_shown";

export interface AuditEvent {
	sessionId: string;
	userId: string;
	eventType: AuditEventType;
	payload: Record<string, unknown>;
}

export interface AuditRecorder {
	record(event: AuditEvent): Promise<void>;
}

/** No-op recorder for tests or when DB is unavailable */
export class NoopAuditRecorder implements AuditRecorder {
	async record(_event: AuditEvent): Promise<void> {
		// intentionally empty
	}
}
