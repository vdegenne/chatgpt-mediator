import {withController} from '@snar/lit'
import {customElement} from 'custom-element-decorator'
import {html, LitElement} from 'lit'
import {withStyles} from 'lit-with-styles'
import {query} from 'lit/decorators.js'
import '../card-element.js'
import {AI_SERVICES, sortingMethods} from '../constants.js'
import {SELECT} from '../forms/components/select.js'
import {store} from '../store.js'
import {themeStore} from '../styles/themeStore.js'
import styles from './settings-dialog.css?inline'

// TODO: remove when official repo implements dialogs
import {type DialogElement} from '@mahmoodkhalil/material-web-3-demo/labs/gb/components/dialog/dialog-element.js'
import '@mahmoodkhalil/material-web-3-demo/labs/gb/components/dialog/md-gb-dialog.js'
import {TEXTFIELD} from '../forms/components/text-field.js'
import {spawnConfirmDialog} from '../imports.js'
import {toast} from '../snackbar.js'

@customElement({name: 'settings-dialog', inject: true})
@withStyles(styles)
@withController(themeStore)
@withController(store)
export class SettingsDialog extends LitElement {
	@query('md-gb-dialog') dialog!: DialogElement

	render() {
		return html`
			<md-gb-dialog style="--min-width: min(100vw, 600px)">
				<header slot="headline">Settings</header>

				<div class="flex flex-col gap-6">
					${SELECT('Sorting method', store, 'sortingMethod', sortingMethods)}
					<div class="flex flex-col gap-3">
						${TEXTFIELD('Redirection URL', store, 'redirectionUrl')}
						<md-gb-chip-set class="flex flex-wrap gap-2">
							${AI_SERVICES.map(
								(service) => html`
									<md-gb-chip
										@click="${() => (store.redirectionUrl = service.url)}"
										?disabled="${service.url === store.redirectionUrl}"
									>
										${service.name}
									</md-gb-chip>
								`,
							)}
						</md-gb-chip-set>
					</div>
				</div>
				<form method="dialog" id="form"></form>

				<md-gb-button
					slot="actions"
					color="tonal"
					error
					@click="${async () => {
						const dialog = await spawnConfirmDialog()
						const ok = await dialog({
							content: 'This will reset all temporary weights.',
						})
						if (ok) {
							store.resetTemporaryWeights()
							toast('Success')
						}
					}}"
				>
					<md-gb-icon>refresh</md-gb-icon>
					Reset temporary weights
				</md-gb-button>
				<div slot="actions" class="flex-1"></div>
				<md-gb-button slot="actions" form="form">Close</md-gb-button>
			</md-gb-dialog>
		`
	}

	show() {
		this.dialog.show()
	}

	close(returnValue?: string) {
		this.dialog.close(returnValue)
	}
}

declare global {
	interface Window {
		settingsDialog: SettingsDialog
	}
	interface HTMLElementTagNameMap {
		'settings-dialog': SettingsDialog
	}
}

export const settingsDialog = (window.settingsDialog = new SettingsDialog())
