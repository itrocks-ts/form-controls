import { build } from '@itrocks/build/build.js'

function openSubForm(template: HTMLTemplateElement)
{
	const form = template.content.querySelector<HTMLFormElement>('form[id]')
	if (!form?.id || !template.isConnected) return

	const host = template.parentElement!
	if (template.closest('form')) {
		// Keep the controls in place and their native form owner outside the parent form.
		for (const control of form.querySelectorAll('button, fieldset, input, output, select, textarea')) {
			if (!control.hasAttribute('form')) {
				control.setAttribute('form', form.id)
			}
		}
		form.hidden = true
		template.before(...form.childNodes)
		document.body.append(form)

		const cleanup = new MutationObserver(() => {
			if (template.isConnected) return
			cleanup.disconnect()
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
