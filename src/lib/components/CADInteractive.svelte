<script>
	import * as THREE from "three";
	import { onMount } from "svelte";

	let canvas;

	onMount(() => {
		const scene = new THREE.Scene();

		const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
		camera.position.set(2, 2, 3);
		camera.lookAt(0, 0, 0);

		const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
		renderer.setSize(400, 400);

		const geometry = new THREE.BoxGeometry(1, 1, 1);
		const material = new THREE.MeshBasicMaterial({ color: "#000" });
		const box = new THREE.Mesh(geometry, material);

		scene.add(box);
		renderer.render(scene, camera);
	})
</script>

<div class="cad-interactive-container">
	<canvas bind:this={canvas}></canvas>
</div>
