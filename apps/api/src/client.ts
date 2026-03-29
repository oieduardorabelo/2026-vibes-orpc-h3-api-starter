import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { RouterClient } from "@orpc/server";
import type { AppRouter } from "./rpc/router.ts";

export function createClient(baseUrl = "http://localhost:3000") {
	const url = `${baseUrl.replace(/\/+$/, "")}/rpc`;
	const link = new RPCLink({
		url,
	});
	return createORPCClient<RouterClient<AppRouter>>(link);
}

export const client = createClient();
