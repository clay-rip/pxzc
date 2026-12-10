import { createFsFromVolume } from "memfs";
import { unzipToMemfs } from "./util/zip.js";
import { encode } from "@msgpack/msgpack";
import { mapKeys, replaceLast } from "./util/misc.js";
import keyMap from "./assets/keyMap.json";
import { volToEntries, downloadTarZst } from "./util/tarZst.js";

const RASTER = /\.(png|jpe?g|gif|bmp|avif)$/i;
const EXT = /\.[^./]*$/;
const get = (o, p) => p.reduce((x, k) => x?.[k], o);
const matches = (n, required) => required.some((g) => g.every(([p, v]) => get(n, p) === v));
const exists = (fs, p) => fs.promises.access(p).then(() => true, () => false);

let converted;
let nameCounter;

let encoderPromise;
const getEncoder = () => (encoderPromise ??= import("@jsquash/webp/encode").then((m) => m.default));

// Next free short name (0, 1, ... a, b, ... 10) in the same directory, or null if it wouldn't be shorter.
async function shortName(fs, ref) {
	const slash = ref.lastIndexOf("/") + 1;
	const dir = ref.slice(0, slash);
	const base = ref.slice(slash);
	const ext = base.match(EXT)?.[0] ?? "";
	let candidate;
	do {
		candidate = (nameCounter++).toString(36) + ext;
	} while (await exists(fs, "/" + dir + candidate)); // don't clobber files not yet renamed
	return candidate.length < base.length ? dir + candidate : null;
}

// Converts to webp when smaller, then renames to a short name. Returns the new ref.
function optimizeImage(fs, ref) {
	if (!converted.has(ref)) {
		converted.set(
			ref,
			(async () => {
				if (!(await exists(fs, "/" + ref))) return ref;

				let webp = null;
				if (RASTER.test(ref)) {
					const encodeWebp = await getEncoder();
					const src = await fs.promises.readFile("/" + ref);
					const bmp = await createImageBitmap(new Blob([src])); // gifs cant be animated anyways
					const ctx = new OffscreenCanvas(bmp.width, bmp.height).getContext("2d");
					ctx.drawImage(bmp, 0, 0);
					const encoded = new Uint8Array(
						await encodeWebp(ctx.getImageData(0, 0, bmp.width, bmp.height), { lossless: 1, exact: 1 }),
					);
					if (encoded.length < src.length) webp = encoded;
				}

				let out = webp ? ref.replace(RASTER, ".webp") : ref;
				out = (await shortName(fs, out)) ?? out;
				if (out === ref) return ref;

				if (webp) {
					await fs.promises.writeFile("/" + out, webp);
					await fs.promises.unlink("/" + ref);
				} else {
					await fs.promises.rename("/" + ref, "/" + out);
				}
				return out;
			})(),
		);
	}
	return converted.get(ref);
}

async function rewriteRefs(fs, node) {
	if (!node || typeof node !== "object") return;
	for (const { required, path } of contentPaths) {
		const ref = matches(node, required) && get(node, path);
		if (typeof ref === "string") get(node, path.slice(0, -1))[path.at(-1)] = await optimizeImage(fs, ref);
	}
	for (const v of Object.values(node)) await rewriteRefs(fs, v);
}

// ough
const contentPaths = [
	{
		required: [
			[
				[["type"], "shape"],
				[["format", "variant"], "svg"],
			],
			[[["type"], "image"]],
			[[["type"], "frame"]],
		],
		path: ["content"],
	},
	{
		required: [[[["type"], "image"]]],
		path: ["mask"],
	},
	{
		required: [
			[
				[["type"], "shape"],
				[["format", "fill", "type"], "pattern"],
			],
		],
		path: ["format", "fill", "value", "svg"],
	},
];

export async function compress(file, destructiveMode, deleteThumbnail) {
	converted = new Map();
	nameCounter = 0;

	const vol = await unzipToMemfs(file, "/");
	const fs = createFsFromVolume(vol);

	let manifest = JSON.parse(await fs.promises.readFile("/manifest.json", "utf8"));
	await vol.promises.unlink("/manifest.json");

	if (deleteThumbnail) {
		await vol.promises.unlink("/thumbnail.webp");
	} else if (destructiveMode) {
		if ((await exists(fs, "/thumbnail.webp")) && !(await exists(fs, "/t"))) {
			await fs.promises.rename("/thumbnail.webp", "/t");
		}
	}

	if (destructiveMode) {
		await rewriteRefs(fs, manifest);
	}

	manifest = mapKeys(manifest, keyMap);
	await fs.promises.writeFile("/m", encode(manifest));

	await downloadTarZst(volToEntries(vol), replaceLast(file.name, ".pxz", ".pxtz"));
}
