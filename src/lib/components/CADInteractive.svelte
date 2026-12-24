<script>
	import { onMount } from "svelte";

	import * as THREE from "three";
	import { OrbitControls } from "three/addons/controls/OrbitControls.js";

	let windowWidth = $state(0);
	let windowHeight = $state(0);

	let canvas;

	onMount(() => {
		// Handle window adjustement
		const updateSize = () => {
			windowWidth = window.innerWidth;
			windowHeight = window.innerHeight;
		};

		updateSize();

		window.addEventListener('resize', updateSize);

		// ThreeJS Scene Setup
		const scene = new THREE.Scene();

		const camera = new THREE.PerspectiveCamera(75, windowWidth / windowHeight, 0.1, 2000);
		camera.position.set(2, 2, 3);
		camera.lookAt(0, 0, 0);

		const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
		renderer.setSize(windowWidth, windowHeight);

		const geometry = new THREE.BoxGeometry(1, 1, 1);
		const material = new THREE.MeshBasicMaterial({ color: "#000" });
		const box = new THREE.Mesh(geometry, material);

		scene.add(box);
		renderer.render(scene, camera);

		// Cleanup all the functions
		return () => window.removeEventListener('resize', updateSize);
	})
</script>

<div class="cad-interactive-container">
	<canvas bind:this={canvas}></canvas>
</div>
