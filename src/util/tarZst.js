import { packTar } from "modern-tar";
import { compressStream } from "zstd-stream";

export async function downloadTarZst(entries, filename = "export.pxtz") {
	const tar = await packTar(entries);
	const zst = await compressStream(new Blob([tar]).stream(), { level: 19 });
	download(await new Response(zst).blob(), filename);
}

export function download(blob, filename) {
	const a = document.createElement("a");
	a.href = URL.createObjectURL(blob);
	a.download = filename;
	a.click();
	URL.revokeObjectURL(a.href);
}

export function volToEntries(vol, root = "/") {
	const json = vol.toJSON(root, {}, false, true); // { "/a.bin": Buffer, "/emptydir": null }

	return Object.entries(json).map(([p, data]) => {
		const name = p.replace(/^\/+/, ""); // tar names should be relative

		return data === null
			? { header: { name: name + "/", type: "directory", size: 0 } }
			: { header: { name, size: data.length }, body: data };
	});
}

