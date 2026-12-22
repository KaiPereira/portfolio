import { error, redirect } from "@sveltejs/kit";
import { getPostBySlug } from "$lib/posts";

export function load({ params }) {
	const post = getPostBySlug(params.slug);

	if (!post) {
		error(404, "Project not found");
	}

	if (post.path !== `/projects/${params.slug}`) {
		redirect(308, post.path);
	}

	return {
		post
	};
}
