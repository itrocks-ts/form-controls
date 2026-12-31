import { ObjectOrType }       from '@itrocks/class-type'
import { EDIT, HTML, OUTPUT } from '@itrocks/transformer'
import { resolveTransformer } from '@itrocks/transformer'
import { controlField }       from './field'
import { ControlScope }       from './field'
import { escapeHtml }         from './field'

type OutputMandatoryContainer = (
	render: (container?: object) => Promise<unknown>, attributes: string
) => Promise<string>

let outputMandatoryContainer: OutputMandatoryContainer = async (render, attributes) =>
	`<div${attributes}>${(await render()) ?? ''}</div>`

export async function readOnlyControl<T extends object>(
	value: unknown, target: ObjectOrType<T>, property: keyof T, scope?: ControlScope
): Promise<string>
{
	// Load property-view after the framework has composed reflection.
	const { visibilityOf } = require('@itrocks/property-view') as typeof import('@itrocks/property-view')
	if ((await visibilityOf(target, property, HTML, EDIT, () => value)) !== 'visible') return ''
	if ((await visibilityOf(target, property, HTML, OUTPUT, () => value)) !== 'visible') return ''

	const output = resolveTransformer(target, property, HTML, OUTPUT)
	const render = async (container?: object) => output
		? await output(value, target, property, container, HTML, OUTPUT)
		: escapeHtml(value ?? '')

	if ((scope?.label === false) && (scope.container === false)) {
		return (await render()) ?? ''
	}

	const { id, label } = controlField(target, property, {
		label:  (scope?.label === false) ? false : 'caption',
		prefix: scope?.prefix ?? ''
	})
	const labelledBy = label ? ` role="group" aria-labelledby="${id}-label"` : ''
	const content    = await outputMandatoryContainer(render, ` data-read-only id="${id}"${labelledBy}`)

	return label + content
}

export function readOnlyOutputDependsOn(render: OutputMandatoryContainer)
{
	outputMandatoryContainer = render
}
