import { getAllProjects } from "$lib/posts";

export function load() {
	return {
		posts: getAllProjects()
	};
}
