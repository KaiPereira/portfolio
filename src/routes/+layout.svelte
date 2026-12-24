<script lang="ts">
	import "../app.css"
	import CADInteractive from "$lib/components/CADInteractive.svelte"
	import { onMount, onDestroy } from "svelte"
	import { wrap } from "comlink"
	import CADWorker from "$lib/CAD-interactive/worker?worker"
	
	let { children } = $props();

	let worker;
	let workerAPI;
	let result = $state(null);

	onMount(async () => {
		worker = new CADWorker();

		workerAPI = wrap(worker);
		
		// result = await workerAPI.heavyCalculation(21);
	});


	onDestroy (() => {
		worker?.terminate();
	});
</script>

<CADInteractive />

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

