const assert = require('node:assert/strict')
const test = require('node:test')

const { Hidden } = require('@itrocks/property-view')
const { Label } = require('@itrocks/property-view')
const { ReadOnly } = require('@itrocks/read-only')
const { CONTINUE, EDIT, HTML, OUTPUT, setPropertyTransformer } = require('@itrocks/transformer')
const {
	checkboxControl,
	controlField,
	formControl,
	linkedObjectsControl,
	multilineControl,
	objectControl,
	renderControl,
	textControl
} = require('@itrocks/form-controls')

class CrewMember {
	job = 'Camera "A" & B'
}

setPropertyTransformer(CrewMember, 'job', HTML, EDIT, (value, object, property, scope) =>
	textControl(value, controlField(object, property, scope))
)

test('built-in controls keep their full submitted names in a scoped row', () => {
	const member = new CrewMember()
	const field = controlField(member, 'job', { prefix: 'crew.3', label: false })

	assert.match(checkboxControl(true, field), /name="crew\.3\.job" type="hidden" value="0"/)
	assert.match(checkboxControl(true, field), /<input checked id="crew\.3\.job" name="crew\.3\.job"/)
	assert.match(multilineControl('<script>', field), /name="crew\.3\.job">&lt;script&gt;<\/textarea>/)
	assert.match(objectControl('Camera "A"', 12, '/job/summary', field), /name="crew\.3\.job_id" type="hidden" value="12"/)
	assert.match(linkedObjectsControl([{ caption: 'Crew', id: '9' }], field, '/job/summary'),
		/data-field-name="crew\.3\.job".*name="crew\.3\.job_id\.9"/)
})

test('translates a custom label before escaping it and keeps list captions out of the form', () => {
	class Entry {}
	Label('Client & project')(Entry.prototype, 'job')
	const depends = {
		displayOf:   () => 'Alias',
		fieldIdOf:   String,
		fieldNameOf: String,
		tr:          text => 'Translated ' + text
	}
	const field = controlField(Entry, 'job', undefined, depends)
	assert.equal(field.caption, 'Translated Client & project')
	assert.equal(field.label, '<label for="job">Translated Client &amp; project</label>')
	assert.equal(controlField(Entry, 'name', undefined, depends).caption, 'Translated Alias')
	assert.equal(controlField(Entry, 'job', { prefix: 'line', label: false }, depends).label, '')
})

test('the same transformer renders an ordinary input and a row input', async () => {
	const member = new CrewMember()
	assert.match(await formControl(member.job, member, 'job'),
		/<label for="job">job<\/label>\s*<input id="job" name="job"/)
	assert.equal(await renderControl(member, 'job', 'crew.1'),
		'<input id="crew.1.job" name="crew.1.job" value="Camera &quot;A&quot; &amp; B">')
})

test('read-only controls reuse HTML output and escape values without an output transformer', async () => {
	class Entry {
		code = '<code>'
		text = '<example>'
	}

	ReadOnly()(Entry.prototype, 'code')
	ReadOnly()(Entry.prototype, 'text')
	setPropertyTransformer(Entry, 'code', HTML, EDIT, () => assert.fail('edit transformer called'))
	setPropertyTransformer(Entry, 'code', HTML, OUTPUT, () => '<strong>Formatted</strong>')
	setPropertyTransformer(Entry, 'text', HTML, OUTPUT, false)

	const entry = new Entry()
	const form  = await formControl(entry.code, entry, 'code')
	assert.match(form, /<label id="code-label">code<\/label>/)
	assert.match(form, /aria-labelledby="code-label"><strong>Formatted<\/strong>/)
	assert.doesNotMatch(form, /<input|name=/)
	assert.equal(await renderControl(entry, 'text', 'entries.1'),
		'<div data-read-only id="entries.1.text">&lt;example&gt;</div>')

	const scope = { container: false, label: false, prefix: 'entries.1' }
	assert.equal(await formControl(entry.code, entry, 'code', scope), '<strong>Formatted</strong>')
	assert.equal(await formControl(entry.text, entry, 'text', scope), '&lt;example&gt;')
})

test('ordinary and scoped controls fall back to HTML output when edit declines', async () => {
	setPropertyTransformer(CrewMember, 'job', HTML, EDIT, false)
	setPropertyTransformer(CrewMember, 'job', HTML, EDIT, value => value ? CONTINUE : '', true)
	setPropertyTransformer(CrewMember, 'job', HTML, OUTPUT, (_value, _target, _property, _data, _format, dir) => dir)
	const member = new CrewMember()

	assert.equal(await formControl(member.job, member, 'job'), OUTPUT)
	assert.equal(await renderControl(member, 'job', 'crew.1'), OUTPUT)
	assert.equal(await formControl('', member, 'job'), '')
})

test('a read-only control respects hidden edit and output rules', async () => {
	class Entry {
		code = 'internal code'
		secret = 'internal secret'
	}

	ReadOnly()(Entry.prototype, 'code')
	ReadOnly()(Entry.prototype, 'secret')
	Hidden(HTML, EDIT)(Entry.prototype, 'code')
	Hidden(HTML, OUTPUT)(Entry.prototype, 'secret')

	const entry = new Entry()
	assert.equal(await formControl(entry.code, entry, 'code'), '')
	assert.equal(await formControl(entry.secret, entry, 'secret'), '')
	const scope = { container: false, label: false, prefix: 'entries.1' }
	assert.equal(await formControl(entry.code, entry, 'code', scope), '')
	assert.equal(await formControl(entry.secret, entry, 'secret', scope), '')
})
