import {html} from 'lit'
import {TEXTAREA} from '../forms/components/text-field.js'
import {Question} from '../objects/Question.js'
import {toast} from '../snackbar.js'
import {store} from '../store.js'
import {confirmDialog} from './confirm.js'
import {Dialog} from './dialogs.js'

export function questionDialog(
	question?: medchat.QuestionInterface | Question,
) {
	return new Promise((resolve, reject) => {
		let type: 'Create' | 'Update'
		let objectId: number | undefined
		let ctrl: Question
		if (question) {
			type = 'Update'
			objectId = question.created
			ctrl = new Question(
				undefined,
				// removeObjectKeys(
				question instanceof Question
					? (question as Question).toJSON()
					: question,
				// ['created'],
				// ),
			)
		} else {
			type = 'Create'
			ctrl = new Question()
		}

		async function submit() {
			if (ctrl.value) {
				const jsoned = ctrl.toJSON()
				if (type === 'Create') {
					jsoned.created = Date.now()
					// await commentsManager.addObject(ctrl)
					store.addQuestion(jsoned)
				} else if (type === 'Update' && objectId) {
					// question!.fromObject(ctrl.toJSON())
					// await commentsManager.updateObject(objectId, ctrl.toJSON())
					try {
						await store.updateQuestion(jsoned)
					} catch (err: any) {
						toast(err.message)
						reject(err)
					}
				}
				resolve(jsoned)
				dialog.close()
			}
		}

		async function deleteQuestion() {
			if (type === 'Update' && objectId !== undefined) {
				try {
					await confirmDialog({content: 'This action is irreversible'})
					await store.deleteQuestion(ctrl.toJSON())
					dialog.close()
					toast('Question was deleted')
				} catch (err: any) {
					if (err === undefined) {
						// canceled
						return
					}
					toast(err.message)
				}
			}
		}

		const dialog = new Dialog(
			'Question',
			() =>
				html`<!-- -->
					<div class="flex flex-col">
						${TEXTAREA('', ctrl, 'value', {
							supportingText: 'Use %s for as the input placeholder',
						})}
					</div>
					<!-- -->`,
			{
				ctrl,
				closeButton: undefined,
				width: 700,
				actions: () =>
					html`<!-- -->
						${
							question
								? html`<!---->
										<md-gb-button color="tonal" error @click=${deleteQuestion}>
											<md-gb-icon>delete</md-gb-icon>
											Delete
										</md-gb-button>
										<!---->`
								: null
						}
						<md-gb-button close>Close</md-gb-button>
						<md-gb-button
							color="tonal"
							?disabled="${!ctrl.value}"
							@click="${submit}"
							>${type}</md-gb-button
						>
						<!-- -->`,
			},
		)
	})
}
