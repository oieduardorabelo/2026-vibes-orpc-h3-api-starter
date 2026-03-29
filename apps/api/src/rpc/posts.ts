import { os } from "@orpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { posts } from "../db/schema.ts";
import type { Context } from "./context.ts";

const p = os.$context<Context>();

const withNotFound = p.errors({
	NOT_FOUND: { status: 404, message: "Not found" },
});

const PostIdSchema = z.object({
	id: z.number().int().positive(),
});

const CreatePostSchema = z.object({
	title: z.string().min(1).max(255),
	content: z.string().min(1),
});

const UpdatePostSchema = z.object({
	id: z.number().int().positive(),
	title: z.string().min(1).max(255).optional(),
	content: z.string().min(1).optional(),
	published: z.boolean().optional(),
});

const list = p.input(z.object({}).optional()).handler(async ({ context }) => {
	return context.db.query.posts.findMany({
		orderBy: (posts, { desc }) => [desc(posts.createdAt)],
	});
});

const getById = withNotFound
	.input(PostIdSchema)
	.handler(async ({ input, context, errors }) => {
		const post = await context.db.query.posts.findFirst({
			where: eq(posts.id, input.id),
		});
		if (!post)
			throw errors.NOT_FOUND({ message: `Post ${input.id} not found` });
		return post;
	});

const create = p.input(CreatePostSchema).handler(async ({ input, context }) => {
	const [post] = context.db.insert(posts).values(input).returning().all();
	return post;
});

const update = withNotFound
	.input(UpdatePostSchema)
	.handler(async ({ input, context, errors }) => {
		const { id, ...values } = input;
		const [post] = context.db
			.update(posts)
			.set({ ...values, updatedAt: new Date() })
			.where(eq(posts.id, id))
			.returning()
			.all();
		if (!post) throw errors.NOT_FOUND({ message: `Post ${id} not found` });
		return post;
	});

const remove = withNotFound
	.input(PostIdSchema)
	.handler(async ({ input, context, errors }) => {
		const [post] = context.db
			.delete(posts)
			.where(eq(posts.id, input.id))
			.returning()
			.all();
		if (!post)
			throw errors.NOT_FOUND({ message: `Post ${input.id} not found` });
		return post;
	});

export const postsRouter = p.router({
	list,
	getById,
	create,
	update,
	delete: remove,
});
