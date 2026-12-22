<script>
	import WritingLayout from "$lib/components/WritingLayout.svelte"
	
	export let data;
</script>

<WritingLayout 
	title="My Journal" 
	description="I love writing about my experiences meeting new people and projects I'm working on, so here you can learn more about what I'm making and my life! - Kai"
	meta_title="Journal - Life Experiences and Notes"
	meta_description="This is a re-collection of cool experiences I've had in my life, random stuff I find interesting, and projects I've made!"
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
