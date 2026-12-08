import { ObjectOrType } from '@itrocks/class-type'
import { toCssId }      from '@itrocks/rename'
import { toField }      from '@itrocks/rename'
import { tr }           from '@itrocks/translate'

export type ControlField = {
	id:    string,
	label: string,
	name:  string
}

export type ControlScope = {
	label?: boolean | 'caption',
	prefix: string
}

export type FieldDependencies = {
	displayOf:   <T extends object>(object: ObjectOrType<T>, property: keyof T) => string,
	fieldIdOf:   (property: PropertyKey) => string,
	fieldNameOf: (property: PropertyKey) => string,
	tr:          (text: string) => string
}

const fieldDependencies: FieldDependencies = {
	displayOf: (target, property) => {
		// Load property-view after the framework has composed reflection.
		const { displayOf } = require('@itrocks/property-view') as typeof import('@itrocks/property-view')
		return displayOf(target, property)
	},
	fieldIdOf:   toCssId,
	fieldNameOf: toField,
	tr
}

export function controlField<T extends object>(
	target: ObjectOrType<T>, property: keyof T, scope?: ControlScope, depends: FieldDependencies = fieldDependencies
): ControlField
{
	const prefix = scope?.prefix ? (scope.prefix + '.') : ''
	const id     = escapeHtml(prefix + depends.fieldIdOf(property))
	const name   = escapeHtml(prefix + depends.fieldNameOf(property))
	let   label  = ''
	if (scope?.label !== false) {
		const caption   = escapeHtml(depends.tr(depends.displayOf(target, property)))
		const attribute = (scope?.label === 'caption')
			? `id="${id}-label"`
			: `for="${id}"`
		label = `<label ${attribute}>${caption}</label>`
	}
	return { id, label, name }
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
