import { serve } from "h3";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../app.ts";
import { createClient } from "../client.ts";
import { type AppDatabase, createDatabase } from "../db/index.ts";
import { posts } from "../db/schema.ts";

type Server = ReturnType<typeof serve>;
type Client = ReturnType<typeof createClient>;

let server: Server;
let client: Client;
let testDb: AppDatabase;

beforeAll(() => {
	testDb = createDatabase(":memory:");
	const app = createApp({ db: testDb });
	server = serve(app, { port: 0 });
	const url = server.url?.replace("[::]", "localhost");
	client = createClient(url);
});

afterAll(async () => {
	await server.close();
});

beforeEach(() => {
	testDb.delete(posts).run();
});

describe("posts.create", () => {
	it("creates a post and returns it", async () => {
		const post = await client.posts.create({
			title: "Hello",
			content: "World",
		});

		expect(post).toMatchObject({
			id: expect.any(Number),
			title: "Hello",
			content: "World",
			published: false,
		});
		expect(post.createdAt).toBeDefined();
		expect(post.updatedAt).toBeDefined();
	});

	it("rejects empty title", async () => {
		await expect(
			client.posts.create({ title: "", content: "World" }),
		).rejects.toThrow();
	});

	it("rejects empty content", async () => {
		await expect(
			client.posts.create({ title: "Hello", content: "" }),
		).rejects.toThrow();
	});
});

describe("posts.list", () => {
	it("returns empty array when no posts", async () => {
		const result = await client.posts.list();
		expect(result).toEqual([]);
	});

	it("returns all posts", async () => {
		await client.posts.create({ title: "First", content: "One" });
		await client.posts.create({ title: "Second", content: "Two" });

		const result = await client.posts.list();
		expect(result).toHaveLength(2);
		const titles = result.map((p) => p.title);
		expect(titles).toContain("First");
		expect(titles).toContain("Second");
	});
});

describe("posts.getById", () => {
	it("returns a post by id", async () => {
		const created = await client.posts.create({
			title: "Test",
			content: "Content",
		});

		const post = await client.posts.getById({ id: created.id });
		expect(post.id).toBe(created.id);
		expect(post.title).toBe("Test");
	});

	it("throws NOT_FOUND for missing post", async () => {
		await expect(client.posts.getById({ id: 99999 })).rejects.toThrow();
	});
});

describe("posts.update", () => {
	it("updates title", async () => {
		const created = await client.posts.create({
			title: "Old",
			content: "Content",
		});

		const updated = await client.posts.update({
			id: created.id,
			title: "New",
		});
		expect(updated.title).toBe("New");
		expect(updated.content).toBe("Content");
	});

	it("updates published status", async () => {
		const created = await client.posts.create({
			title: "Draft",
			content: "Content",
		});
		expect(created.published).toBe(false);

		const updated = await client.posts.update({
			id: created.id,
			published: true,
		});
		expect(updated.published).toBe(true);
	});

	it("throws NOT_FOUND for missing post", async () => {
		await expect(
			client.posts.update({ id: 99999, title: "Nope" }),
		).rejects.toThrow();
	});
});

describe("posts.delete", () => {
	it("deletes a post and returns it", async () => {
		const created = await client.posts.create({
			title: "ToDelete",
			content: "Content",
		});

		const deleted = await client.posts.delete({ id: created.id });
		expect(deleted.id).toBe(created.id);

		const remaining = await client.posts.list();
		expect(remaining).toHaveLength(0);
	});

	it("throws NOT_FOUND for missing post", async () => {
		await expect(client.posts.delete({ id: 99999 })).rejects.toThrow();
	});
});
