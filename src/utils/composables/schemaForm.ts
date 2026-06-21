import type { FormField, FieldType } from '../../widgets/form_create/types';

export interface SchemaProperty {
	type?: 'string' | 'integer' | 'number' | 'boolean' | 'array' | 'object';
	format?: string;
	title?: string;
	maxLength?: number;
	minLength?: number;
	anyOf?: SchemaProperty[];
	items?: SchemaProperty;
	default?: unknown;
	'x-component'?: FieldType;
	'x-label'?: string;
	'x-placeholder'?: string;
	'x-order'?: number;
	'x-hidden'?: boolean;
	'x-readonly'?: boolean;
	'x-source'?: string;
	'x-label-field'?: string;
	'x-value-field'?: string;
	'x-options'?: Array<{ label: string; value: unknown }>;
}

export interface RequestSchema {
	properties: Record<string, SchemaProperty>;
	required?: string[];
	title?: string;
}

export interface SourceConfig {
	url: string;
	labelField: string;
	valueField: string;
}

export function extractSources(schema: RequestSchema): Record<string, SourceConfig> {
	const sources: Record<string, SourceConfig> = {};
	for (const [key, prop] of Object.entries(schema.properties)) {
		if (prop['x-source']) {
			sources[key] = {
				url: prop['x-source'],
				labelField: prop['x-label-field'] ?? 'name',
				valueField: prop['x-value-field'] ?? 'uuid',
			};
		}
	}
	return sources;
}

export function parseSchemaToFields(
	schema: RequestSchema,
	optionsMap: Record<string, any[]> = {},
): FormField[] {
	const { properties, required = [] } = schema;

	const fields: FormField[] = [];

	for (const [key, prop] of Object.entries(properties)) {
		if (prop['x-hidden']) continue;

		const type = resolveComponent(prop);

		const field: FormField = {
			key,
			label: prop['x-label'] ?? prop.title ?? key,
			type,
			required: required.includes(key),
			placeholder: prop['x-placeholder'],
			default: prop.default,
		};

		if (type === 'input') {
			const stringVariant = prop.anyOf?.find(p => p.type === 'string') ?? prop;
			if (stringVariant.maxLength) field.maxLen = stringVariant.maxLength;
			if (stringVariant.minLength) field.minLen = stringVariant.minLength;
			const fmt = prop.format ?? stringVariant.format;
			if (fmt === 'email') field.email = true;

			// integer → 'digits' (только целые), number → 'number' (с дробью)
			const numericType = prop.type ?? prop.anyOf?.find(p => p.type === 'integer' || p.type === 'number')?.type;
			if (numericType === 'integer') field.inputType = 'digits';
			else if (numericType === 'number') field.inputType = 'number';
		}

		if (type === 'multiselect' || type === 'select') {
			const xOptions = prop['x-options'];
			if (xOptions) {
				field.options = xOptions;
				field.optionKey = 'value';
				field.optionLabel = 'label';
			} else {
				const labelField = prop['x-label-field'] ?? 'name';
				const valueField = prop['x-value-field'] ?? 'uuid';
				field.options = optionsMap[key] ?? [];
				field.optionKey = (o: any) => o[valueField];
				field.optionLabel = (o: any) => o[labelField];
			}
		}

		fields.push(field);
	}

	const entries = Object.entries(properties);
	return fields.sort((a, b) => {
		const aOrder = properties[a.key]?.['x-order'] ?? entries.findIndex(([k]) => k === a.key);
		const bOrder = properties[b.key]?.['x-order'] ?? entries.findIndex(([k]) => k === b.key);
		return aOrder - bOrder;
	});
}

export function toInputProps(field?: FormField) {
	if (!field) return {};
	return {
		required:    field.required,
		maxLen:      field.maxLen,
		minLen:      field.minLen,
		default:     field.default as string | number | null | undefined,
		placeholder: field.placeholder,
		email:       field.email,
		mask:        field.mask,
	};
}

export function toTextareaProps(field?: FormField) {
	if (!field) return {};
	return {
		required:    field.required,
		maxLen:      field.maxLen,
		minLen:      field.minLen,
		default:     field.default as string | null | undefined,
		placeholder: field.placeholder,
	};
}

function resolveComponent(prop: SchemaProperty): FieldType {
	if (prop['x-component']) return prop['x-component'];
	if (prop.type === 'boolean') return 'checkbox';
	if (prop.type === 'array') return 'multiselect';
	return 'input';
}
