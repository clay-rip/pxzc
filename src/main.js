const fileInput = document.getElementById("file-input");
const destructiveModeInput = document.getElementById("destructive-mode");
const deleteThumbnailInput = document.getElementById("delete-thumbnail");

fileInput.addEventListener("change", async (event) => {
	const file = event.target.files?.[0];
	event.target.value = "";
	if (!file) return;

	if (file.name.endsWith(".pxz")) {
		const destructiveMode = destructiveModeInput.checked;
		const deleteThumbnail = deleteThumbnailInput.checked;
		console.log("compressing:", { name: file.name, destructiveMode, deleteThumbnail });
		try {
			const { compress } = await import("./compress.js");
			await compress(file, destructiveMode, deleteThumbnail);
		} catch (e) {
			alert("couldn't compress - check browser console");
			throw e;
		}
	} else if (file.name.endsWith(".pxtz")) {
		console.log("decompressing:", { name: file.name });
		try {
			const { decompress } = await import("./decompress.js");
			await decompress(file);
		} catch (e) {
			alert("couldn't decompress - check browser console");
			throw e;
		}
	}
});
