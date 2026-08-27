import { db } from '@common/db';
import { posts, user } from '@common/db/schema';
import { desc, eq } from 'drizzle-orm';

const postSelect = {
	id: posts.id,
	title: posts.title,
	content: posts.content,
	authorId: posts.authorId,
	authorName: user.name,
	createdAt: posts.createdAt,
	updatedAt: posts.updatedAt,
};

export async function findAll() {
	return await db
		.select(postSelect)
		.from(posts)
		.leftJoin(user, eq(posts.authorId, user.id))
		.orderBy(desc(posts.createdAt));
}

export async function findById(id: string) {
	const [post] = await db
		.select(postSelect)
		.from(posts)
		.leftJoin(user, eq(posts.authorId, user.id))
		.where(eq(posts.id, id));

	return post;
}

export async function create(data: { title: string; content: string; authorId: string }) {
	const [post] = await db.insert(posts).values(data).returning();

	return post;
}

export async function update(id: string, data: { title?: string; content?: string }) {
	const [post] = await db
		.update(posts)
		.set({
			...data,
			updatedAt: new Date(),
		})
		.where(eq(posts.id, id))
		.returning();

	return post;
}

export async function remove(id: string) {
	await db.delete(posts).where(eq(posts.id, id));
}
