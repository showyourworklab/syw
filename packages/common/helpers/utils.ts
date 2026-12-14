/**
 * Get an object's value by a key using a case-insensitive match
 * @function
 * @param key - String key of the desired value (case-insensitive)
 * @param object - Any object
 * @returns Whatever the value is
 */
export const getObjectValue = (key: string | null | undefined, object: Record<string, unknown> | null | undefined): unknown => {
	const safeKey = key && object
		? Object.keys(object).find((value, index) =>
			String(key).toLowerCase() === String(value).toLowerCase()
		) : null;
	return safeKey && object?.hasOwnProperty(safeKey) ? object[safeKey] : null;
}

/**
 * Gets a trimmed string, leaving out values that aren't strings or are empty
 * @function
 * @param value - Any value
 * @returns Trimmed string, or null when value isn't a string or is empty
 */
export const getString = (value: unknown): string | null =>
	typeof value === 'string' ? value.trim() || null : null
