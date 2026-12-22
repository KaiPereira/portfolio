<script lang="ts">
	let { children } = $props();
	import "../app.css"
</script>

<main class="flex justify-center py-10">
	<div class="w-full max-w-4xl">
		
		<div class="flex justify-between mb-4 border-b-1 pb-2">
			<div class="flex gap-10">
				<a href="/">Home</a>
				<a href="/journal">Journal</a>
				<a href="/projects">Projects</a>
			</div>

			Kai's Website :D 
		</div>

		{@render children?.()}
	</div>
</main>

