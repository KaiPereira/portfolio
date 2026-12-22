import { marked } from "marked";
import { building } from "$app/environment";

export const prerender = true;

export async function load() {
	const markdown_url = "https://api.github.com/repos/KaiPereira/KaiPereira/contents/README.md";

	try {
		const markdown_req = await fetch(markdown_url , { headers: { Accept: "application/vnd.github.raw" } });


		if (!markdown_req.ok) throw new Error("Failed to fetch README :(");


		let markdown = await markdown_req.text();
		markdown = markdown.replaceAll("@", " (at) ");


		const html = marked.parse(markdown);

		return { readmeHTML: html };
	} catch (error) {
		if (building) throw error;

		return {
			readmeHTML: "<p>My cat nibbled on the server cables so the site is unable to load :(</p><img src='https://hc-cdn.hel1.your-objectstorage.com/s/v3/74584484766b750a3dee2dc4fa21fcd7c074a0b0_image_from_ios.jpg'></img>"
		}
	}
}
