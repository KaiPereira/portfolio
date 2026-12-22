<script>
	import WritingLayout from "$lib/components/WritingLayout.svelte"
	
	export let data;
</script>

<WritingLayout 
	title="Projects" 
	description="I love spreading stories of my raw experiences building projects to teach and inspire others to create amazing things :D"
	meta_title="Projects - Write-ups and Photo's"
	meta_description="Detailed write-ups of my experience building projects and learnings and failures along the way."
>
	{#each data.posts as post}
		<div>
			<div class="flex gap-4 items-center mb-2">
				<h2 class="m-0 text-xl"><a href={`/journal/${post.slug}`} class="!text-main no-hover">{post.metadata.title}</a></h2>
				<p class="!m-4 text-sm">{post.metadata.date}</p>
			</div>
			<p class="mt-0">{post.metadata.description}</p>
		</div>
	{/each}
</WritingLayout>
