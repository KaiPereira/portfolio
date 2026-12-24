<script>
	import * as THREE from "three";
	import { onMount } from "svelte";

	let canvas;

	onMount(() => {
		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
		camera.position.set(2, 2, 3);

		const renderer = new THREE.WebGLRenderer({ canvas, antialiasing: true });
		renderer.setSize(1, 1);
	})
</script>

<div class="cad-interactive-container">
	<canvas bing:this={canvas}></canvas>
</div>
