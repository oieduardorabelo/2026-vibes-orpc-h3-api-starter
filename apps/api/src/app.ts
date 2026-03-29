import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { H3 } from "h3";
import type { AppDatabase } from "./db/index.ts";
import { createContext } from "./rpc/context.ts";
import { router } from "./rpc/router.ts";

interface CreateAppOptions {
	db?: AppDatabase;
}

export function createApp(options: CreateAppOptions = {}) {
	const app = new H3();

	const rpcHandler = new RPCHandler(router, {
		interceptors: [
			onError((error) => {
				console.error("[oRPC error]", error);
			}),
		],
	});

	const openAPIHandler = new OpenAPIHandler(router, {
		plugins: [
			new OpenAPIReferencePlugin({
				schemaConverters: [new ZodToJsonSchemaConverter()],
				specGenerateOptions: {
					info: {
						title: "oRPC H3 API Starter API",
						version: "0.0.0",
					},
				},
			}),
		],
		interceptors: [
			onError((error) => {
				console.error("[OpenAPI error]", error);
			}),
		],
	});

	app.all("/rpc/**", async (event) => {
		const { matched, response } = await rpcHandler.handle(event.req, {
			prefix: "/rpc",
			context: createContext(options.db),
		});
		if (matched) return response;
	});

	app.get("/health", () => ({ ok: true, timestamp: new Date().toISOString() }));

	app.all("/**", async (event) => {
		const { matched, response } = await openAPIHandler.handle(event.req, {
			context: createContext(options.db),
		});
		if (matched) return response;
	});

	return app;
}
