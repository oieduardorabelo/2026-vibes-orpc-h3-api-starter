import { os } from "@orpc/server";
import type { Context } from "./context.ts";
import { postsRouter } from "./posts.ts";

const p = os.$context<Context>();

export const router = p.router({
	posts: postsRouter,
});

export type AppRouter = typeof router;
