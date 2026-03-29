import type { AppDatabase } from "../db/index.ts";
import { db as defaultDb } from "../db/index.ts";

export type Context = {
	db: AppDatabase;
};

export function createContext(db: AppDatabase = defaultDb): Context {
	return { db };
}
