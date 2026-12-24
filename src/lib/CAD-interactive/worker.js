import opencascade from "replicad-opencascadejs";
import opencascadeWasm from "replicad-opencascadejs/wasm?url";
import { setOC } from "replicad";
import { expose } from "comlink";

let loaded = false;

const init = async () => {
	if (loaded) return Promise.resolve(true);

	const OC = await opencascade({
		locateFile: () => opencascadeWasm,
	});
	
	loaded = true;
	setOC(true);

	return true;
}

const started = init();

//function createSquare() {
	//return started.then(() => {
		//return drawBox().blobSTL();
	//});
//}

expose({ });
