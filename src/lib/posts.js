import matter from "gray-matter";
import { marked } from "marked";

const renderer = new marked.Renderer();

renderer.image = ({href, title, text}) => {
	return `<img loading="lazy" src="${href}" alt="${text || ""}" ${title ? ` title="${title}"` : ""}>`;
};

const escapeHtml = (s) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function commentStart(line) {
	let quote = null;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (quote) {
			if (ch === "\\") i++;
			else if (ch === quote) quote = null;
		} else if (ch === '"' || ch === "'" || ch === "`") {
			quote = ch;
		} else if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]))) {
			return i;
		} else if (ch === "/" && line[i + 1] === "/" && line[i - 1] !== ":") {
			return i;
		}
	}
	return -1;
}

renderer.code = ({ text, lang }) => {
	const body = text
		.split("\n")
		.map((line) => {
			const i = commentStart(line);
			if (i === -1) return escapeHtml(line);
			return escapeHtml(line.slice(0, i)) + `<span class="code-comment">${escapeHtml(line.slice(i))}</span>`;
		})
		.join("\n");
	const langClass = lang ? ` class="language-${escapeHtml(lang.split(/\s/)[0])}"` : "";
	return `<pre><code${langClass}>${body}\n</code></pre>\n`;
};

marked.setOptions({ renderer });

const files = import.meta.glob("/src/lib/posts/**/*.md", { eager: true, as: "raw" });

function resolveImageHref(href, filepath) {
	if (!href || /^([a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(href)) return href;

	const resolved = new URL(href, `file://${filepath}`).pathname;
	for (const prefix of ["/src/lib/posts/images/", "/static/images/"]) {
		if (resolved.startsWith(prefix)) return "/images/" + resolved.slice(prefix.length);
	}
	return href;
}

function parseMarkdown(raw, filepath) {
	const { data, content } = matter(raw);
	const parts = filepath.split("/");
	const filename = parts.at(-1);
	const folder = parts.at(-2);

	const isMain = filename === "main.md";
	const slug = isMain ? folder : filename.replace(".md", "");
	const section = data.type === "project" ? "projects" : "journal";

	return {
		filepath,
		filename,
		folder,
		isMain,
		slug,
		path: `/${section}/${slug}`,
		metadata: data,
		content: marked(content, {
			walkTokens: (token) => {
				if (token.type === "image") token.href = resolveImageHref(token.href, filepath);
			}
		})
	};
}

const posts = Object.entries(files).map(([path, raw]) => parseMarkdown(raw, path));

export function getAllJournals() {
	return posts
		.filter(post => !post.metadata.disabled && post.metadata.date && post.metadata.title && post.metadata.type == "journal")
		.sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date));
}

export function getAllProjects() {
	return posts
		.filter(post => !post.metadata.disabled && post.metadata.date && post.metadata.title && post.metadata.type == "project")
		.sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date));
}

export function getAllWriting() {
	return [...getAllJournals(), ...getAllProjects()]
		.sort((a, b) => new Date(b.metadata.date) - new Date(a.metadata.date));
}

export function getPostBySlug(slug) {
	const lower = slug.toLowerCase();
	return posts.find((post) => post.slug.toLowerCase() === lower);
}

