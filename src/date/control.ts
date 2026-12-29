import { ControlField } from '../field'
import { escapeHtml }   from '../field'
import { fieldMarkup }  from '../field'

export function dateControl(value: string, field: ControlField, defaultTime?: string): string
{
	const { id, name } = field
	const time         = (defaultTime === undefined) ? '' : ` data-time="${escapeHtml(defaultTime)}"`
	const inputValue   = value ? ` value="${escapeHtml(value)}"` : ''
	return fieldMarkup(field, `<input data-type="date"${time} id="${id}" name="${name}"${inputValue}>`)
}
