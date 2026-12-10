import JSZip from "jszip";
import { unpackTar } from "modern-tar";
import { decompressStream } from "zstd-stream";
import { decode } from "@msgpack/msgpack";
import { mapKeys, invertMap, replaceLast } from "./util/misc.js";
import { download } from "./util/tarZst.js";
import keyMap from "./assets/keyMap.json";

const RASTER = /\.(webp|png|jpe?g|gif|bmp|avif)$/i;
const ZIP_EPOCH = new Date(Date.UTC(1980, 0, 1));
const idToName = invertMap(keyMap);
const THUMBNAIL_SHORT = "t";
const THUMBNAIL_FULL = "thumbnail.webp";
const MANIFEST_SHORT = "m";

export async function decompress(file) {
	const zip = new JSZip();

	for (const { header, data } of await unpackTar(await decompressStream(file.stream()))) {
		const opts = { date: ZIP_EPOCH, createFolders: false };

		if (header.type === "directory") {
			zip.file(header.name, null, { ...opts, dir: true });
		} else if (header.name === MANIFEST_SHORT) {
			const json = JSON.stringify(mapKeys(decode(data), idToName));
			zip.file("manifest.json", json, { ...opts, compression: "DEFLATE" });
		} else {
			const name = header.name === THUMBNAIL_SHORT ? THUMBNAIL_FULL : header.name;
			zip.file(name, data, {
				...opts,
				compression: RASTER.test(name) ? "STORE" : "DEFLATE",
			});
		}
	}

	download(await zip.generateAsync({ type: "blob" }), replaceLast(file.name, ".pxtz", ".pxz"));
}
