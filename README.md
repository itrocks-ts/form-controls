[![npm version](https://img.shields.io/npm/v/@itrocks/form-controls?logo=npm)](https://www.npmjs.org/package/@itrocks/form-controls)
[![npm downloads](https://img.shields.io/npm/dm/@itrocks/form-controls)](https://www.npmjs.org/package/@itrocks/form-controls)
[![GitHub](https://img.shields.io/github/last-commit/itrocks-ts/form-controls?color=2dba4e&label=commit&logo=github)](https://github.com/itrocks-ts/form-controls)
[![issues](https://img.shields.io/github/issues/itrocks-ts/form-controls)](https://github.com/itrocks-ts/form-controls/issues)
[![discord](https://img.shields.io/discord/1314141024020467782?color=7289da&logo=discord&logoColor=white&label=discord)](https://25.re/ditr)

# form-controls

Reusable HTML form controls for it.rocks property editors.

*This documentation was written by an artificial intelligence and may contain errors or approximations.
It has not yet been fully reviewed by a human. If anything seems unclear or incomplete,
please feel free to contact the author of this package.*

## Usage

```sh
npm i @itrocks/form-controls
```

The standard framework registers the HTML edit transformers for each property type and loads the browser behaviours.
Generic edit forms include the shared stylesheet through `@itrocks/edit`.

```ts
import { renderControl } from '@itrocks/form-controls'

const html = await renderControl(crewMember, 'job', 'crew.1')
```

This renders the standard control for `job` with the field name `crew.1.job` and omits its label. Each field of that
row must use the same prefix. The object picker also renders the companion hidden field `crew.1.job_id`.

## API

- `formControl(value, target, property, scope?)` selects the HTML edit transformer registered on the property or
  its type and falls back to the HTML output transformer. It displays properties marked with
  [`@ReadOnly()`](https://github.com/itrocks-ts/read-only) directly through their
  output transformer. The target can be an instance or its class.
- `renderControl(object, property, prefix)` reads the property and renders a scoped control without a label.
- `controlField(target, property, scope?, dependencies?)` provides the escaped field ID, field name and label
  markup to use when implementing an edit transformer. The optional `caption` contains the translated text
  before escaping, including any `@Label` override. Naming, property display and translation use the
  standard framework conventions by default. Pass overrides for these conventions when rendering outside it.rocks.
- `ControlScope` contains a dotted `prefix` without a trailing dot. Use `label: false` to omit the label or
  `label: 'caption'` to give the label an ID for use with `aria-labelledby`.
  For a read-only property in an existing container, pass `label: false` and `container: false`
  to render just the formatted value. The caller supplies the field ID on its own element.
  A custom HTML edit transformer can accept it as its fourth argument and pass it to `controlField`.
- `escapeHtml(value)` escapes HTML characters in text or a double-quoted attribute.

The markup helpers accept a `ControlField` from `controlField`.

- `checkboxControl(value, field)` emits the checkbox and its unchecked fallback field.
- `dateControl(value, field, defaultTime?)` accepts a formatted date. Passing a default time enables time entry
  and preserves the time when selecting a day. Use an empty string for an optional time.
- `numberControl(value, field)` accepts a value already formatted for display.
- `fileControl(field)` emits the file input.
- `linkedObjectsControl(entries, field, fetch)` renders multiple linked inputs from caption and ID pairs.
- `multilineControl(value, field)` renders a textarea.
- `objectControl(caption, objectId, fetch, field)` renders the visible autocomplete input and its hidden ID.
- `passwordControl(value, field)` renders the password input and preserves an existing password via the ignore marker.
- `textControl(value, field)` renders the default text input.

A standalone template can include `@itrocks/form-controls/browser/build.js` as a module and
`@itrocks/form-controls/css/form-controls.css` as a stylesheet. The browser module activates date pickers,
autocomplete and linked inputs on initial and dynamically inserted controls. Clicking a field label focuses the first
editable control that follows it within the same container and selects its text when the control supports selection.
Mark action controls with `data-form-action` to leave them out of this search.

Editable object fields show a chevron. Multiple links keep their add button. Date fields show a calendar icon,
including fields with a time. Both indicators are CSS backgrounds and take no extra tab stops.
Click or tap to open either picker without changing the value. Focus alone never opens a picker.
Escape closes the picker and keeps focus on its input.

### Independent inline forms

Wrap a form with a unique ID in `<template data-sub-form>` to display it inside a view that may itself be a form.
The browser module opens the form when the template enters the document. Within another form it keeps the controls
in place, associates them with their own form using the native `form` attribute and removes that form when the
template leaves the page. Put the template in the container that should scroll into view.

```html
<div id="comment-7">
	<template data-sub-form>
		<form action="/comment/7/save" id="edit-comment-7" method="post">
			<textarea name="text" aria-label="Comment"></textarea>
			<button type="submit">Save comment</button>
		</form>
	</template>
</div>
```

Add `data-submit-with-parent="comments"` to the template to include changes when the parent form is submitted.
If the form data differs from its initial values, the parent receives all the inline fields with the given prefix,
such as `comments.text`. Use distinct prefixes or field names when several forms can be open at once.
Saving the inline form directly keeps its original field names. Removing the template stops the parent from
including those fields.
