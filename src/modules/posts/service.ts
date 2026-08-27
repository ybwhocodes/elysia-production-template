import * as repository from './repository';

export async function getAllPosts() {
	return await repository.findAll();
}

export async function getPostById(id: string) {
	return await repository.findById(id);
}

export async function createPost(data: { title: string; content: string; authorId: string }) {
	return await repository.create(data);
}

export async function updatePost(id: string, userId: string, data: { title?: string; content?: string }) {
	const post = await repository.findById(id);

	if (!post) return { error: 'not_found' as const };
	if (post.authorId !== userId) return { error: 'forbidden' as const };

	return { data: await repository.update(id, data) };
}

export async function deletePost(id: string, userId: string) {
	const post = await repository.findById(id);

	if (!post) return { error: 'not_found' as const };
	if (post.authorId !== userId) return { error: 'forbidden' as const };

	await repository.remove(id);
	return { data: true };
}
