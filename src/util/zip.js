import { Volume } from "memfs";
import path from 'path-browserify';
import JSZip from "jszip";

export async function unzipToMemfs(zipData, targetDir = "/") {
	const vol = new Volume();
	const zip = await JSZip.loadAsync(zipData);

	for (const [relativePath, entry] of Object.entries(zip.files)) {
		const destPath = path.posix.resolve(targetDir, relativePath);

		if (!destPath.startsWith(path.posix.resolve(targetDir))) {
			throw new Error(`Unsafe zip entry path: ${relativePath}`);
		}

		if (entry.dir) {
			await vol.promises.mkdir(destPath, { recursive: true });
			continue;
		}

		await vol.promises.mkdir(path.posix.dirname(destPath), { recursive: true });

		const content = await entry.async("uint8array");
		await vol.promises.writeFile(destPath, content);
	}

	return vol;
}
