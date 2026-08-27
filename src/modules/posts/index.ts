import { withAuth } from '@common/middleware/auth-guard';
import { Elysia, t } from 'elysia';
import * as service from './service';

/**
 * Posts CRUD Module
 *
 * Demonstrates public/protected routes with ownership validation.
 */
export const postsModule = withAuth(new Elysia({ prefix: '/api/posts' }))
	// GET /api/posts - Public (anyone can view)
	.get(
		'/',
		async () => {
			const posts = await service.getAllPosts();
			return {
				data: posts,
				total: posts.length,
			};
		},
		{
			detail: {
				tags: ['Posts'],
				summary: 'Get all posts',
				description: 'Public endpoint - returns all posts with author info',
			},
		},
	)

	// GET /api/posts/:id - Public
	.get(
		'/:id',
		async ({ params, set }) => {
			const post = await service.getPostById(params.id);

			if (!post) {
				set.status = 404;
				return { error: 'Not Found', message: 'Post not found' };
			}

			return { data: post };
		},
		{
			params: t.Object({
				id: t.String({ format: 'uuid' }),
			}),
			detail: {
				tags: ['Posts'],
				summary: 'Get post by ID',
				description: 'Public endpoint - returns a single post',
			},
		},
	)

	// POST /api/posts - Authenticated users
	.post(
		'/',
		async ({ body, user, set }: any) => {
			const post = await service.createPost({
				title: body.title,
				content: body.content,
				authorId: user.id,
			});

			set.status = 201;
			return {
				message: 'Post created successfully',
				data: post,
			};
		},
		{
			auth: true, // 👈 Require login (any authenticated user)
			body: t.Object({
				title: t.String({ minLength: 1, maxLength: 255 }),
				content: t.String({ minLength: 1 }),
			}),
			detail: {
				tags: ['Posts'],
				summary: 'Create post',
				description: 'Protected - creates a new post for authenticated user',
			},
		},
	)

	// PUT /api/posts/:id - Owner only
	.put(
		'/:id',
		async ({ params, body, user, set }: any) => {
			const result = await service.updatePost(params.id, user.id, body);

			if ('error' in result) {
				set.status = result.error === 'not_found' ? 404 : 403;
				return {
					error: result.error === 'not_found' ? 'Not Found' : 'Forbidden',
					message: result.error === 'not_found' ? 'Post not found' : 'You can only update your own posts',
				};
			}

			return {
				message: 'Post updated successfully',
				data: result.data,
			};
		},
		{
			auth: true, // 👈 Require login + ownership check in handler
			params: t.Object({
				id: t.String({ format: 'uuid' }),
			}),
			body: t.Object({
				title: t.Optional(t.String({ minLength: 1, maxLength: 255 })),
				content: t.Optional(t.String({ minLength: 1 })),
			}),
			detail: {
				tags: ['Posts'],
				summary: 'Update post',
				description: 'Protected - updates a post (owner only)',
			},
		},
	)

	// DELETE /api/posts/:id - Owner only
	.delete(
		'/:id',
		async ({ params, user, set }: any) => {
			const result = await service.deletePost(params.id, user.id);

			if ('error' in result) {
				set.status = result.error === 'not_found' ? 404 : 403;
				return {
					error: result.error === 'not_found' ? 'Not Found' : 'Forbidden',
					message: result.error === 'not_found' ? 'Post not found' : 'You can only delete your own posts',
				};
			}

			return {
				message: 'Post deleted successfully',
			};
		},
		{
			auth: true, // 👈 Require login + ownership check in handler
			params: t.Object({
				id: t.String({ format: 'uuid' }),
			}),
			detail: {
				tags: ['Posts'],
				summary: 'Delete post',
				description: 'Protected - deletes a post (owner only)',
			},
		},
	);
