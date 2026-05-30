import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as consultSchema from "./schemas/consult/index";
import * as mcnSchema from "./schemas/mcn/index";

export const schema = {
	...consultSchema,
	...mcnSchema,
};

export type Database = ReturnType<typeof createDatabase>;

export function createDatabase(connectionString: string) {
	const pool = new pg.Pool({ connectionString });
	return drizzle(pool, { schema });
}

export async function pingDatabase(db: Database): Promise<boolean> {
	try {
		await db.execute(sql`SELECT 1`);
		return true;
	} catch {
		return false;
	}
}
