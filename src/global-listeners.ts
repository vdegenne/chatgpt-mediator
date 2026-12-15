import {chatGptUrl} from '@vdegenne/links'
import {$} from 'html-vision/queries.js'
import {openSettingsDialog} from './imports.js'
import {getMainPage} from './pages/index.js'
import {store} from './store.js'

const inputNames = ['INPUT', 'TEXTAREA', 'MD-FILLED-TEXT-FIELD']
export function eventIsFromInput(event: Event) {
	return (event.composedPath() as HTMLElement[]).some((el) => {
		return (
			inputNames.includes(el.tagName) || el.hasAttribute?.('contenteditable')
		)
	})
}

window.addEventListener('keypress', async (event: KeyboardEvent) => {
	// console.log(event)

	if (event.altKey || event.ctrlKey) {
		return
	}

	if (eventIsFromInput(event)) {
		return
	}

	const button = $(`[key="${event.key}"]`)
	if (button) {
		button?.click()
		return
	}

	switch (event.key) {
		case 'd':
			// ;(await getThemeStore()).toggleMode()
			break
		case 's':
			openSettingsDialog()
			break
	}
})

window.addEventListener('voice-recorder-open', () => {
	getMainPage().clearSelection()
	getMainPage().gamepad = true
})

window.addEventListener('voice-recorder-submit', async (event: Event) => {
	let {input, mode} = ((event as CustomEvent).detail ?? {}) as {
		input: string
		mode: number
	}
	input = input.trim().replace(/\s+/g, ' ').toLowerCase()
	if (input && mode === 0 && store.query) {
		window.location.href = chatGptUrl(`${input} ${store.query} ?`)
	}
})

// document.addEventListener('contextmenu', (event: MouseEvent) => {
// 	if (
// 		event.composedPath().some((i) => (i as HTMLElement).nodeName === 'MD-ITEM')
// 	) {
// 		// event.preventDefault() // empêche le menu natif
// 	}
// })

window.addEventListener(
	'pointermove',
	function () {
		try {
			getMainPage()!.gamepad = false
		} catch {}
	},
	{passive: true},
)
