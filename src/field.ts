import { ObjectOrType } from '@itrocks/class-type'
import { toCssId }      from '@itrocks/rename'
import { toField }      from '@itrocks/rename'
import { tr }           from '@itrocks/translate'

export type ControlField = {
	caption?: string,
	id:       string,
	label:    string,
	name:     string
}

export type ControlScope = {
	container?: boolean,
	label?:     boolean | 'caption',
	prefix:     string
}

export type FieldDependencies = {
	displayOf:   <T extends object>(object: ObjectOrType<T>, property: keyof T) => string,
	fieldIdOf:   (property: PropertyKey) => string,
	fieldNameOf: (property: PropertyKey) => string,
	tr:          (text: string) => string
}

export function controlField<T extends object>(
	target: ObjectOrType<T>, property: keyof T, scope?: ControlScope, depends?: FieldDependencies
): ControlField
{
	const prefix = scope?.prefix ? (scope.prefix + '.') : ''
	const id     = escapeHtml(prefix + (depends?.fieldIdOf ?? toCssId)(property))
	const name   = escapeHtml(prefix + (depends?.fieldNameOf ?? toField)(property))
	let   label  = ''
	let   caption: string | undefined
	if (scope?.label !== false) {
		// Load property-view after the framework has composed reflection.
		const { labelTextOf } = require('@itrocks/property-view') as typeof import('@itrocks/property-view')
		const attribute = (scope?.label === 'caption')
			? `id="${id}-label"`
			: `for="${id}"`

		caption = (depends?.tr ?? tr)(labelTextOf(target, property, depends?.displayOf))
		label   = `<label ${attribute}>${escapeHtml(caption)}</label>`
	}
	return { caption, id, label, name }
}

export function escapeHtml(value: unknown): string
{
	return String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
}

export function fieldMarkup(field: ControlField, markup: string, separator = '\n\t\t\t\t'): string
{
	return field.label ? (field.label + separator + markup) : markup
}
