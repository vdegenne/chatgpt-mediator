import {unsafeHTML} from 'lit/directives/unsafe-html.js'

// export const nothingYet = () => html`
// 	<div class="flex items-center justify-center gap-3 m-6">
// 		<md-icon>folder_open</md-icon>
// 		<span>Nothing yet :-(</span>
// 	</div>
// `
//
// export const loading = () => html`<!-- -->
// 	<div class="flex items-center justify-center m-12">
// 		<md-circular-progress indeterminate></md-circular-progress>
// 	</div>
// 	<!-- -->`

export function renderChip(value: string) {
	return unsafeHTML(
		value.replaceAll(
			'%s',
			`<md-gb-chip></md-gb-chip>``<span class="opacity-70">${placeHolderTransform}</span>`,
			// `<span class="rounded-full bg-(--md-sys-color-on-surface) size-4 inline-block align-middle mx-1"></span>`,
			// `<span class="text-(--md-sys-color-outline-variant)">${placeHolderTransform}</span>`,
			// `<md-suggestion-chip>${placeHolderTransform}</md-suggestion-chip>`,
		),
	)
}
