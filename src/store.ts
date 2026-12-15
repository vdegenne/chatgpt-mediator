import {PropertyValues, ReactiveController, state} from '@snar/lit'
import {saveToLocalStorage} from 'snar-save-to-local-storage'
import {
	AI_SERVICES,
	availablePages,
	defaultQuestions,
	SortingMethod,
} from './constants.js'
import {Page} from './pages/index.js'

@saveToLocalStorage('chatgpt-mediator:store')
export class AppStore extends ReactiveController {
	@state() page: Page = 'main'

	@state() query = ''
	@state() questions: medchat.QuestionInterface[] = [...defaultQuestions]

	@state() sortingMethod: SortingMethod = 'Creation date'

	@state() redirectionUrl = AI_SERVICES[0]!.url
	@state() customRedirectionUrl = ''

	getSortedQuestions() {
		return this.questions.sort((q1, q2) => {
			switch (this.sortingMethod) {
				case 'Creation date':
					return q2.created - q1.created
				case 'Weight':
					return q2.weight - q1.weight
				case 'Temporary weight':
					return (q2.temporaryWeight ?? 0) - (q1.temporaryWeight ?? 0)
			}
		})
	}

	protected firstUpdated(_changedProperties: PropertyValues): void {
		this.query = ''
	}

	protected updated(changed: PropertyValues<this>) {
		// const {hash, router} = await import('./router.js')
		if (changed.has('page')) {
			// import('./router.js').then(({router}) => {
			// 	router.hash.$('page', this.page)
			// })
			const page = availablePages.includes(this.page) ? this.page : '404'
			import(`./pages/page-${page}.ts`)
				.then(() => {
					console.log(`Page ${page} loaded.`)
				})
				.catch(() => {})
		}

		if (changed.has('redirectionUrl')) {
			if (!AI_SERVICES.some((s) => s.url === this.redirectionUrl)) {
				this.customRedirectionUrl = this.redirectionUrl
			}
		}
	}

	addQuestion(question: medchat.QuestionInterface) {
		this.questions = [...this.questions, question]
	}

	updateQuestion(question: medchat.QuestionInterface) {
		return new Promise((res, rej) => {
			if (question.created) {
				const found = this.questions.find((q) => q.created === question.created)
				if (found) {
					Object.assign(found, question)
					this.questions = [...this.questions]
					res(found)
				} else {
					rej(new Error('Question not found'))
				}
			} else {
				rej(new Error('Question has no id (created)'))
			}
		})
	}

	deleteQuestion(question: medchat.QuestionInterface) {
		return new Promise<void>((res, rej) => {
			if (!question.created) {
				return rej(new Error('Question needs a valid `created` value'))
			}

			this.questions = this.questions.filter(
				(q) => q.created !== question.created,
			)
			res()
		})
	}

	incrementWeight(question: medchat.QuestionInterface) {
		question.weight++
		question.temporaryWeight = (question.temporaryWeight ?? 0) + 1
		this.questions = [...this.questions]
	}

	resetTemporaryWeights() {
		this.questions.forEach((question) => {
			question.temporaryWeight = 0
		})
		this.questions = [...this.questions]
	}
}

export const store = new AppStore()
