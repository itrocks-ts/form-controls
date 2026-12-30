import { build } from '@itrocks/build/build.js'

function includeChanges(form: HTMLFormElement, prefix: string)
{
	const initial = [...new FormData(form)]

	return ({ formData }: FormDataEvent) => {
		const fields    = [...new FormData(form)]
		const unchanged = (fields.length === initial.length)
			&& fields.every(([name, value], index) => (name === initial[index][0]) && (value === initial[index][1]))
		if (unchanged) return

		for (const [name, value] of fields) {
			formData.append(`${prefix}.${name}`, value)
		}
	}
}

function openSubForm(template: HTMLTemplateElement)
{
	const form = template.content.querySelector<HTMLFormElement>('form[id]')
	if (!form?.id || !template.isConnected) return

	const host   = template.parentElement!
	const parent = template.closest('form')
	if (parent) {
		// Keep the controls in place and their native form owner outside the parent form.
		for (const control of form.querySelectorAll('button, fieldset, input, output, select, textarea')) {
			if (!control.hasAttribute('form')) {
				control.setAttribute('form', form.id)
			}
		}
		form.hidden = true
		template.before(...form.childNodes)
		document.body.append(form)

		const prefix = template.dataset.submitWithParent
		const append = prefix && includeChanges(form, prefix)
		if (append) {
			parent.addEventListener('formdata', append)
		}

		const cleanup = new MutationObserver(() => {
			if (template.isConnected) return
			cleanup.disconnect()
			if (append) {
				parent.removeEventListener('formdata', append)
			}
			form.remove()
		})
		cleanup.observe(document.body, { childList: true, subtree: true })
	}
	else {
		template.replaceWith(form)
	}
	host.scrollIntoView({ block: 'nearest' })
}

// Finish the current build pass before inserting the controls so each listener is attached once.
build<HTMLTemplateElement>('template[data-sub-form]', template => queueMicrotask(() => openSubForm(template)))
