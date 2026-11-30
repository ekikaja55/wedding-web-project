export const MAX_GUEST_NAME_LENGTH = 80;

function safeDecode(value: string): string {
	try {
		return decodeURIComponent(value.replace(/\+/g, ' '));
	} catch {
		return value;
	}
}

function sanitize(value: string): string {
	return value
		.replace(/<[^>]*>/g, '')
		.replace(/[<>]/g, '')
		// eslint-disable-next-line no-control-regex
		.replace(/[\u0000-\u001F\u007F]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, MAX_GUEST_NAME_LENGTH)
		.trim();
}

/**
 * Reads the `to` guest name from a raw query string. An unencoded `&` inside the
 * value (`?to=adam%20&%20sinta`) splits the query, so segments that do not look
 * like a `key=value` pair are re-attached to the `to` value.
 */
export function parseGuestNameFromSearch(search: string): string | null {
	const query = search.startsWith('?') ? search.slice(1) : search;
	if (!query) return null;

	const segments = query.split('&');
	let collecting = false;
	const parts: string[] = [];

	for (const segment of segments) {
		const isPair = /^[A-Za-z0-9_.\-[\]]+=/.test(segment);
		if (!collecting) {
			if (segment.startsWith('to=')) {
				collecting = true;
				parts.push(segment.slice(3));
			}
			continue;
		}
		if (isPair) break;
		parts.push(segment);
	}

	if (!collecting) return null;
	const name = sanitize(parts.map(safeDecode).join('&'));
	return name || null;
}

export function parseGuestName(url: URL): string | null {
	return parseGuestNameFromSearch(url.search);
}
