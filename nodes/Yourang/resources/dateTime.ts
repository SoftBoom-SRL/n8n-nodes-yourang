const NAIVE_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;

/** How far the timezone is ahead of UTC at a given instant, in milliseconds */
function offsetAt(instant: number, timezone: string): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: timezone,
		hourCycle: 'h23',
		year: 'numeric',
		month: 'numeric',
		day: 'numeric',
		hour: 'numeric',
		minute: 'numeric',
		second: 'numeric',
	}).formatToParts(new Date(instant));
	const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
	const local = Date.UTC(
		get('year'),
		get('month') - 1,
		get('day'),
		get('hour'),
		get('minute'),
		get('second'),
	);
	return local - instant;
}

/**
 * Convert a date to an ISO string the API can read without guessing.
 * Values with an offset are left alone, values without one are read in `timezone`.
 */
export function withTimezone(value: unknown, timezone: string): string | undefined {
	if (value === undefined || value === null || value === '') return undefined;
	// Date and Luxon DateTime objects, which expressions such as {{ $now }} return
	if (value instanceof Date) return value.toISOString();
	const toISO = (value as { toISO?: () => string }).toISO;
	if (typeof toISO === 'function') return toISO.call(value);

	const text = String(value).trim();
	const match = NAIVE_DATE_TIME.exec(text);
	if (!match) return text;

	const [year, month, day, hour, minute, second] = match.slice(1).map((part) => Number(part ?? 0));
	const wallClock = Date.UTC(year, month - 1, day, hour, minute, second);
	// The second pass corrects dates close to a daylight saving change
	const guess = wallClock - offsetAt(wallClock, timezone);
	return new Date(wallClock - offsetAt(guess, timezone)).toISOString();
}
