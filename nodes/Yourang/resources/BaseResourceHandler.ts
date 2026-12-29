import {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	JsonObject,
	NodeApiError,
	NodeOperationError,
} from 'n8n-workflow';
import { withTimezone } from './dateTime';

/** The envelope of a list: the items are in `data`, or in `data.items` */
interface ApiResponse extends IDataObject {
	ok?: boolean;
	data?: IDataObject[] | (IDataObject & { items?: IDataObject[] });
	meta?: IDataObject;
}

/**
 * Base abstract class for resource handlers
 * Provides common functionality for all Yourang resources
 */
export abstract class BaseResourceHandler {
	protected context: IExecuteFunctions;
	protected baseUrl: string;

	constructor(context: IExecuteFunctions, baseUrl: string) {
		this.context = context;
		this.baseUrl = baseUrl;
	}

	/**
	 * Execute an operation for this resource
	 */
	abstract execute(operation: string, itemIndex: number): Promise<IDataObject>;

	/**
	 * Helper: Get a node parameter
	 */
	protected getParameter<T = unknown>(
		parameterName: string,
		itemIndex: number,
		defaultValue?: T,
	): T {
		return this.context.getNodeParameter(parameterName, itemIndex, defaultValue) as T;
	}

	/**
	 * Helper: Make authenticated HTTP request
	 */
	protected async httpRequest(options: {
		method: IHttpRequestMethods;
		url: string;
		body?: IDataObject;
		qs?: IDataObject;
		headers?: IDataObject;
	}): Promise<IDataObject> {
		try {
			return await this.context.helpers.httpRequestWithAuthentication.call(
				this.context,
				'yourangApi',
				{
					method: options.method,
					url: options.url,
					body: options.body,
					qs: options.qs,
					headers: options.headers,
					// The API reads lists as repeated parameters: ?channels=call&channels=order
					arrayFormat: 'repeat',
				},
			);
		} catch (error) {
			throw new NodeApiError(this.context.getNode(), error as JsonObject);
		}
	}

	/**
	 * Helper: Build request body from parameters (only non-empty values)
	 * Validates that required fields have non-empty values
	 */
	protected buildBody(
		fields: Array<{ param: string; bodyKey?: string; required?: boolean }>,
		itemIndex: number,
	): IDataObject {
		const body: IDataObject = {};
		const missingFields: string[] = [];

		for (const field of fields) {
			const value = this.getParameter(field.param, itemIndex, '');
			const key = field.bodyKey || field.param;
			const isEmptyString = typeof value === 'string' && value.trim() === '';

			// Validate required fields
			if (field.required && (!value || isEmptyString)) {
				missingFields.push(field.param);
			}

			// Add to body if value is provided (non-empty)
			if (value && !isEmptyString) {
				body[key] = value;
			}
		}

		// Throw error if required fields are missing
		if (missingFields.length > 0) {
			throw new NodeOperationError(
				this.context.getNode(),
				`Missing required fields: ${missingFields.join(', ')}`,
			);
		}

		return body;
	}

	/**
	 * Helper: Build query string parameters
	 */
	protected buildQueryParams(params: IDataObject): IDataObject {
		const qs: IDataObject = {};

		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined && value !== null && value !== '') {
				qs[key] = value;
			}
		}

		return qs;
	}

	/**
	 * Helper: Handle pagination (returnAll and limit)
	 */
	protected getPaginationParams(itemIndex: number): { returnAll: boolean; limit?: number } {
		const returnAll = this.getParameter<boolean>('returnAll', itemIndex, false);
		const limit = returnAll ? undefined : this.getParameter<number>('limit', itemIndex, 50);

		return { returnAll, limit };
	}

	/**
	 * Helper: Fetch all pages of a paginated list endpoint.
	 * Loops with increasing offset until exhaustion.
	 * Returns { ok, data: [...all items], meta: { total_items } }.
	 *
	 * Supports both response envelopes used by the API:
	 *   - data: [...items]
	 *   - data: { items: [...items], total, limit, offset }  (e.g. GET /orders)
	 *
	 * Termination strategy:
	 *   - When meta.total_items is provided, stop once accumulated >= total_items.
	 *   - When meta is missing (endpoints outside OpenAPI spec), fall back to
	 *     stopping when a short page arrives (items.length < pageSize).
	 *   - A hard iteration cap prevents infinite loops from a misbehaving API.
	 */
	protected async httpRequestAll(options: {
		url: string;
		qs?: IDataObject;
		pageSize?: number;
		startOffset?: number;
	}): Promise<IDataObject> {
		const pageSize = options.pageSize ?? 50;
		const maxIterations = 1000;
		const baseQs = { ...(options.qs ?? {}) };
		const allData: IDataObject[] = [];
		let offset =
			typeof options.startOffset === 'number' && options.startOffset > 0 ? options.startOffset : 0;
		let lastResponse: ApiResponse | undefined;
		let totalItems = 0;
		let hasTotalItems = false;

		for (let iter = 0; iter < maxIterations; iter++) {
			lastResponse = (await this.httpRequest({
				method: 'GET',
				url: options.url,
				qs: { ...baseQs, limit: pageSize, offset },
			})) as ApiResponse;

			const rawData = lastResponse?.data;
			const items: IDataObject[] = Array.isArray(rawData)
				? rawData
				: Array.isArray(rawData?.items)
					? rawData.items
					: [];
			allData.push(...items);

			const rawTotal = lastResponse?.meta?.total_items;
			if (typeof rawTotal === 'number' && rawTotal >= 0) {
				totalItems = rawTotal;
				hasTotalItems = true;
			}

			const reachedEnd = hasTotalItems ? allData.length >= totalItems : items.length < pageSize;

			if (items.length === 0 || reachedEnd) {
				return {
					ok: lastResponse?.ok ?? true,
					data: allData,
					meta: { total_items: hasTotalItems ? totalItems : allData.length },
				};
			}

			offset += pageSize;
		}

		// Safety cap hit — return what we have rather than loop forever
		return {
			ok: lastResponse?.ok ?? true,
			data: allData,
			meta: { total_items: hasTotalItems ? totalItems : allData.length },
		};
	}

	/**
	 * Helper: Extract date part from datetime string (YYYY-MM-DD)
	 * Handles ISO 8601 datetime strings and already-formatted dates
	 *
	 * @param dateTime - ISO 8601 datetime string or date string
	 * @returns Date in YYYY-MM-DD format, or empty string if invalid
	 *
	 * @example
	 * extractDate("2024-12-04T10:30:00Z") // "2024-12-04"
	 * extractDate("2024-12-04") // "2024-12-04"
	 * extractDate("") // ""
	 */
	protected extractDate(dateTime: string): string {
		if (!dateTime || typeof dateTime !== 'string') return '';

		// If already in date format (YYYY-MM-DD), return as is
		const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;
		if (dateOnlyPattern.test(dateTime.trim())) {
			return dateTime.trim();
		}

		// Extract date part from ISO 8601 datetime
		const parts = dateTime.split('T');
		if (parts.length > 0 && dateOnlyPattern.test(parts[0])) {
			return parts[0];
		}

		// If format is unexpected, return empty string
		return '';
	}

	/**
	 * Helper: Parse multi-line string to array
	 */
	protected parseMultilineToArray(input: string): string[] {
		return input
			.split('\n')
			.map((line) => line.trim())
			.filter((line) => line.length > 0);
	}

	/**
	 * Helper: Fetch the pages of a cursor-paginated endpoint, up to `limit` items.
	 * The cursor and has_more flag sit in `meta`, or in `data` next to `items`.
	 * The last cursor is returned in `meta` so that a workflow can resume from it.
	 */
	protected async httpRequestCursor(options: {
		url: string;
		qs: IDataObject;
		pageSize: number;
		limit?: number;
	}): Promise<IDataObject> {
		const maxIterations = 1000;
		const items: IDataObject[] = [];
		const { limit = Infinity } = options;
		let cursor = options.qs.cursor as string | undefined;
		let hasMore = true;
		let extra: IDataObject = {};

		for (let iter = 0; hasMore && items.length < limit && iter < maxIterations; iter++) {
			const response = (await this.httpRequest({
				method: 'GET',
				url: options.url,
				qs: this.buildQueryParams({
					...options.qs,
					cursor,
					limit: Math.min(options.pageSize, limit - items.length),
				}),
			})) as ApiResponse;
			const inData = !Array.isArray(response.data);
			const page = ((inData ? response.data : response.meta) ?? {}) as IDataObject;
			const { items: pageItems, next_cursor: nextCursor, has_more: more, ...rest } = page;
			items.push(...((inData ? (pageItems ?? []) : response.data) as IDataObject[]));
			if (inData) extra = rest;
			// A cursor that does not move would return the same page forever
			hasMore = more !== false && Boolean(nextCursor) && nextCursor !== cursor;
			cursor = (nextCursor as string | null) ?? undefined;
		}

		return {
			ok: true,
			data: items,
			meta: { ...extra, has_more: hasMore, next_cursor: cursor ?? null },
		};
	}

	/**
	 * Helper: Give a date without an offset the workflow's timezone.
	 * The n8n date picker returns local time with no offset, which the API would
	 * otherwise read in its own timezone.
	 */
	protected toApiDateTime(value: unknown): string | undefined {
		return withTimezone(value, this.context.getTimezone());
	}

	/**
	 * Helper: Same as toApiDateTime, for the filters that 0.10.0 already had.
	 * Version 1 nodes keep sending the date as it is, so that a saved workflow
	 * returns the same items after an update.
	 */
	protected toApiDateFilter(value: IDataObject[string]): IDataObject[string] {
		return this.context.getNode().typeVersion >= 1.1 ? this.toApiDateTime(value) : value;
	}

	/**
	 * Helper: Read a JSON parameter, which may be a string or, through an
	 * expression, an already parsed value
	 */
	protected parseJson<T = IDataObject>(value: unknown, label: string): T | undefined {
		if (typeof value !== 'string') return value as T;
		if (!value.trim()) return undefined;
		try {
			return JSON.parse(value);
		} catch {
			throw new NodeOperationError(this.context.getNode(), `${label} must be valid JSON`);
		}
	}

	/**
	 * Helper: Turn a "Custom Fields" collection into { name: value }
	 */
	protected parseCustomFields(value: unknown): IDataObject | undefined {
		const fields = ((value as IDataObject)?.field ?? []) as Array<{ name: string; value: string }>;
		const named = fields.filter((field) => field.name?.trim());
		if (named.length === 0) return undefined;
		return Object.fromEntries(named.map((field) => [field.name.trim(), field.value]));
	}
}
