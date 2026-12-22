<script>
	let { title, description, meta_title, meta_description, children } = $props();
</script>

<svelte:head>
	<title>{meta_title}</title>
	<meta name="description" content={meta_description} />
</svelte:head>

<h1>{title}</h1>
<p>{description}</p>

<div class="flex flex-col gap-4 mt-10">
	{@render children?.()}
</div>
