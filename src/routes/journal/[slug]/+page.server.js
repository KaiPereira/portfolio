import { redirect } from "@sveltejs/kit";
import { getPostBySlug } from "$lib/posts"

export function load({ params }) {
	const post = getPostBySlug(params.slug);

	if (post && post.path !== `/journal/${params.slug}`) {
		redirect(308, post.path);
	}

	return {
		post
	};
}
