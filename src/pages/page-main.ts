import {type ListItemElement} from '@material/web/labs/gb/components/list/list-item-element.js'
import {withController} from '@snar/lit'
import {css, html} from 'lit'
import {withStyles} from 'lit-with-styles'
import {
	customElement,
	property,
	query,
	queryAll,
	state,
} from 'lit/decorators.js'
import {repeat} from 'lit/directives/repeat.js'
import {AI_SERVICES} from '../constants.js'
import {questionDialog} from '../dialogs/question-dialog.js'
import '../question-value-element.js'
import {store} from '../store.js'
import {PageElement} from './PageElement.js'

declare global {
	interface HTMLElementTagNameMap {
		'page-main': PageMain
	}
}

@customElement('page-main')
@withController(store)
@withStyles(css`
	:host {
	}
	:host([gamepad]) md-gb-list-item {
		/*--md-ripple-hover-color: transparent;*/
	}
	md-gb-list-item[selected] {
		/*background-color: var(--md-sys-color-surface-container-highest);*/
	}
	md-gb-list-item[inert] {
		/*opacity: 0.4;*/
	}
`)
export class PageMain extends PageElement {
	@state() selectedQuestionId = -1

	/**
	 * We set true by default to avoid cursor selection on page load.
	 */
	@property({type: Boolean, reflect: true}) gamepad = true

	@queryAll('md-gb-list-item') itemElements!: ListItemElement[]
	@query('md-gb-list-item[selected]') selectedItemElement!: ListItemElement

	render() {
		const questions = store.getSortedQuestions()
		const service = AI_SERVICES.find((s) => s.url === store.redirectionUrl)

		return html`<!---->
			<div class="px-12 py-5">
				<div class="text-right px-4 pb-2 text-(--md-sys-color-outline)">
					${service?.name ?? 'custom'}
				</div>
				<md-gb-list segmented>
					${repeat(
						questions,
						(q) => q.created,
						(question, i) => {
							return html`
								<md-gb-list-item
									?disabled=${!store.query}
									?static="${this.gamepad}"
									data-id="${question.created}"
									?selected="${this.selectedQuestionId === question.created}"
									@pointerup="${async (event: PointerEvent) => {
										if (event.button === 2) {
											event.preventDefault()
											try {
												await questionDialog(question)
											} catch {
												// canceled
											}
										} else if (event.button === 0 && store.query) {
											store.incrementWeight(question)
											this.visitLink(question.value)
										}
									}}"
								>
									<div
										slot="leading"
										class="text-xs text-(--md-sys-color-outline-variant)"
									>
										${i}
									</div>
									<question-value-element
										question=${question.value}
									></question-value-element>

									<div slot="trailing-text">
										${store.sortingMethod === 'Temporary weight' ? question.temporaryWeight : question.weight}
									</div>
								</md-gb-list-item>
							`
						},
					)}
				</md-gb-list>
			</div>

			<md-gb-fab
				class="fixed bottom-5 right-5"
				@click=${async () => {
					try {
						await questionDialog()
					} catch (err) {}
				}}
			>
				<md-gb-icon>add</md-gb-icon>
			</md-gb-fab>
			<!----> `
	}

	previous() {
		if (!store.query) return
		const elements = this.itemElements
		const current = this.selectedItemElement
		let previousIndex = elements.length - 1
		if (current) {
			const currIndex = [...elements].indexOf(current)
			previousIndex = (currIndex - 1 + elements.length) % elements.length
		}
		this.selectedQuestionId = Number(
			elements[previousIndex]?.dataset?.id ?? '-1',
		)
	}
	next() {
		if (!store.query) return
		const elements = this.itemElements
		const current = this.selectedItemElement
		let nextIndex = 0
		if (current) {
			const currIndex = [...elements].indexOf(current)
			nextIndex = (currIndex + 1) % elements.length
		}
		this.selectedQuestionId = Number(elements[nextIndex]?.dataset?.id ?? '-1')
	}

	clickSelectedItemElement() {
		if (!store.query) return
		this.selectedItemElement?.dispatchEvent(new PointerEvent('pointerup'))
		this.selectedItemElement?.click()
	}

	clearSelection() {
		this.selectedQuestionId = -1
	}

	visitLink(question: string) {
		const formedQuestion = question.replaceAll('%s', `${store.query}`)
		const url = store.redirectionUrl
		window.location.href = url?.replace(
			'%s',
			encodeURIComponent(formedQuestion),
		)
	}
}

// export const pageMain = new PageMain();
