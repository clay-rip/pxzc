export function mapKeys(value, map) {
	if (Array.isArray(value)) return value.map((v) => mapKeys(v, map));

	if (value?.constructor === Object) {
		const out = {};
		for (const [k, v] of Object.entries(value)) {
			out[Object.hasOwn(map, k) ? map[k] : k] = mapKeys(v, map);
		}
		return out;
	}

	return value;
}

export const invertMap = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));

export function replaceLast(str, search, replacement) {
	const i = str.lastIndexOf(search);
	if (i === -1) return str;
	return str.slice(0, i) + replacement + str.slice(i + search.length);
}