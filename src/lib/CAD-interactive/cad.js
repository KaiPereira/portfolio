import { drawRoundedRectangle } from "replicad"

export function drawBox() {
	return drawRoundedRectangle(30, 50)
		.sketchOnPlane()
		.extrude(20)
		.shell(thickness, (f) => f.inPlane("XY", 20));
}
