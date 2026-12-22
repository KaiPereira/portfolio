<script>
	export let post;

	$: jsonLd = JSON.stringify({
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		"headline": post.metadata.title,
		"datePublished": post.metadata.date,
		"dateModified": post.metadata.date,
		"url": `https://kaipereira.com${post.path}`,
		"description": post.metadata.description,
		"author": {
			"@type": "Person",
			"name": "Kai Pereira",
			"url": "https://kaipereira.com"
		}
	});
</script>

<svelte:head>
	<title>{post.metadata.title} - Kai Pereira</title>
	<meta name="description" content={post.metadata.description} />
	<meta property="og:title" content={post.metadata.title} />
	<meta property="og:description" content={post.metadata.description} />
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

{#if post.isMain}
	<h1>{post.metadata.title}</h1>
	<p>{post.metadata.description}</p>
{/if}

<div class="markdown">{@html post.content}</div>
