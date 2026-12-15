import {html, LitElement, nothing} from 'lit'
import {withStyles} from 'lit-with-styles'
import {customElement, property} from 'lit/decorators.js'
import {store} from './store.js'

@customElement('question-value-element')
@withStyles()
export class QuestionValueElement extends LitElement {
	@property() question = ''

	// createRenderRoot() {
	// 	return this
	// }

	render() {
		const parts = this.question.split('%s')

		return html`<!---->
			${parts.map(
				(part, index) => html`
					${part}${
						index < parts.length - 1 ? this.#renderQueryValue() : nothing
					}
				`,
			)}
			<!---->`
	}

	#renderQueryValue() {
		const query = store.query
		return html`<div
			class="inline-flex items-center rounded-full bg-(--md-sys-color-surface) px-3 py-1 text-sm font-medium text-(--md-sys-color-on-surface)"
		>
			${query}
		</div>`
	}
}
