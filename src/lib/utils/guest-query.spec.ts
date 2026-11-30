import { describe, expect, it } from 'vitest';
import { parseGuestNameFromSearch } from './guest-query';

describe('parseGuestNameFromSearch', () => {
	it('returns null when no to param', () => {
		expect(parseGuestNameFromSearch('')).toBeNull();
		expect(parseGuestNameFromSearch('?foo=bar')).toBeNull();
	});

	it('decodes a simple name', () => {
		expect(parseGuestNameFromSearch('?to=adam')).toBe('adam');
		expect(parseGuestNameFromSearch('?to=adam%20')).toBe('adam');
	});

	it('recovers an unencoded ampersand', () => {
		expect(parseGuestNameFromSearch('?to=adam%20&%20sinta')).toBe('adam & sinta');
	});

	it('keeps an encoded ampersand', () => {
		expect(parseGuestNameFromSearch('?to=Adam%20%26%20Sinta')).toBe('Adam & Sinta');
	});

	it('stops at the next key=value pair', () => {
		expect(parseGuestNameFromSearch('?to=adam%20&%20sinta&ref=wa')).toBe('adam & sinta');
	});

	it('strips html and caps length', () => {
		expect(parseGuestNameFromSearch('?to=%3Cb%3Eadam%3C%2Fb%3E')).toBe('adam');
		expect(parseGuestNameFromSearch(`?to=${'a'.repeat(200)}`)?.length).toBe(80);
	});
});
