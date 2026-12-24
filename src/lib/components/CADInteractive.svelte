<script>
	import { onMount } from "svelte";

	import * as THREE from "three";
	import { OrbitControls } from "three/addons/controls/OrbitControls.js";

	let windowWidth = $state(0);
	let windowHeight = $state(0);

	let canvas;

	onMount(() => {
		windowWidth = window.innerWidth;
		windowHeight = window.innerHeight;

		// ThreeJS Scene Setup
		const scene = new THREE.Scene();

		const camera = new THREE.PerspectiveCamera(75, windowWidth / windowHeight, 0.1, 2000);
		camera.position.set(0, 0, 3);

		const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
		renderer.setSize(windowWidth, windowHeight);

		const geometry = new THREE.BoxGeometry(1, 1, 1);
		const material = new THREE.MeshBasicMaterial({ color: "#000" });
		const box = new THREE.Mesh(geometry, material);
		scene.add(box);

		const edges = new THREE.LineSegments(
			new THREE.EdgesGeometry(geometry),
			new THREE.LineBasicMaterial({ color: "#fff" })
		);
		box.add(edges);

		const controls = new OrbitControls(camera, canvas);
		controls.enableDamping = true;
		controls.enableZoom = true;
		controls.enablePan = true;

		renderer.render(scene, camera);

		// Handle window adjustement
		const updateSize = () => {
			windowWidth = window.innerWidth;
			windowHeight = window.innerHeight;

			camera.aspect = windowWidth / windowHeight;
			camera.updateProjectionMatrix();
			renderer.setSize(windowWidth, windowHeight);
		};

		window.addEventListener('resize', updateSize);

		renderer.setAnimationLoop(() => {
			controls.update(),
			renderer.render(scene, camera)
		});

		// Cleanup all the functions
		return () => {
			window.removeEventListener('resize', updateSize);
			renderer.setAnimationLoop(null);
			controls.dispose();
			renderer.dispose();
		};
	})
</script>

<div class="cad-interactive-container">
	<canvas bind:this={canvas}></canvas>
</div>
