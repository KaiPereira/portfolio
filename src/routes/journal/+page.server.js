import { getAllJournals } from "$lib/posts";

export function load() {
	return {
		posts: getAllJournals()
	};
}
