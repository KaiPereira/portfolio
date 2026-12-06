import { marked } from "marked";
import { building } from "$app/environment";

export const prerender = true;

export async function load() {
	const markdown_url = "https://api.github.com/repos/KaiPereira/KaiPereira/contents/README.md";
	const commits_url_readme = "https://api.github.com/repos/KaiPereira/KaiPereira/commits?path=README.md&per_page=1";
	const commits_url_portfolio = "https://api.github.com/repos/KaiPereira/portfolio/commits?path=README.md&per_page=1";

	try {
		const markdown_req = await fetch(markdown_url , { headers: { Accept: "application/vnd.github.raw" } });
			
		const commits_req_readme = await fetch(commits_url_readme , { headers: { Accept: "application/vnd.github+json" } });
		const commits_req_portfolio = await fetch(commits_url_portfolio , { headers: { Accept: "application/vnd.github+json" } });


		if (!markdown_req.ok) throw new Error("Failed to fetch README :(");

		if (!commits_req_readme.ok || !commits_req_portfolio.ok) throw new Error("Couldn't find the commits, but who cares yk :/");


		let markdown = await markdown_req.text();
		markdown = markdown.replaceAll("@", " (at) ");

		const commits_readme = await commits_req_readme.json();
		const commits_portfolio = await commits_req_portfolio.json();

		const readme_date = new Date(commits_readme[0].commit.committer.date);
		const portfolio_date = new Date(commits_portfolio[0].commit.committer.date);

		const last_updated = readme_date > portfolio_date ? readme_date : portfolio_date;		


		const html = marked.parse(markdown);

		return { readmeHTML: html, lastUpdated: last_updated.toLocaleDateString() };
	} catch (error) {
		if (building) throw error;

		return {
			readmeHTML: "<p>My cat nibbled on the server cables so the site is unable to load :(</p><img src='https://hc-cdn.hel1.your-objectstorage.com/s/v3/74584484766b750a3dee2dc4fa21fcd7c074a0b0_image_from_ios.jpg'></img>",
			lastUpdated: "I have no clue..."
		}
	}
}
