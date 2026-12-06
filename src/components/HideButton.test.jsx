import assert from 'node:assert/strict'
import React from 'react'
import { afterEach, mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { setApiKey } from '../api/apiClient.js'
import HideButton from './HideButton.jsx'

// Renderitza directament el component amb hooks mínims perquè el repo no té DOM de test.
function renderInteractive(props) {
  const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
  const states = []
  function render() {
    const previousDispatcher = internals.H
    let hookIndex = 0
    internals.H = {
      useState(initialValue) {
        const index = hookIndex++
        if (!(index in states)) states[index] = initialValue
        return [states[index], (value) => {
          states[index] = typeof value === 'function' ? value(states[index]) : value
        }]
      },
    }

    try {
      return HideButton(props)
    } finally {
      internals.H = previousDispatcher
    }
  }

  const element = render()
  return {
    button: element.props.children[0],
    alert: element.props.children[1],
    rerender: render,
  }
}

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

function render(props) {
  return renderToStaticMarkup(
    <MemoryRouter><HideButton id={7} {...props} /></MemoryRouter>,
  )
}

test('mostra hide per a una submission visible', () => {
  assert.match(render({ hidden: false }), /<button type="button">hide<\/button>/)
})

test('mostra unhide per a una submission amagada', () => {
  assert.match(render({ hidden: true }), /<button type="button">unhide<\/button>/)
})

test('crida onHidden quan hide acaba correctament', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ id: 7, points: 12, hidden: true }, { status: 201 }))
  let callbacks = 0
  const component = renderInteractive({ id: 7, hidden: false, onHidden: () => { callbacks++ } })

  await component.button.props.onClick()

  assert.equal(callbacks, 1)
})

test('crida onUnhidden quan unhide acaba correctament', async () => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))
  let callbacks = 0
  const component = renderInteractive({ id: 7, hidden: true, onUnhidden: () => { callbacks++ } })

  await component.button.props.onClick()

  assert.equal(callbacks, 1)
})

test('desactiva el botó mentre la petició està en curs', async () => {
  let resolveRequest
  mock.method(globalThis, 'fetch', () => new Promise((resolve) => { resolveRequest = resolve }))
  const component = renderInteractive({ id: 7, hidden: false })

  const request = component.button.props.onClick()
  const pending = component.rerender()

  assert.equal(pending.props.children[0].props.disabled, true)
  resolveRequest(Response.json({ id: 7, points: 12, hidden: true }, { status: 201 }))
  await request
})

test('si hide falla no crida callbacks i mostra l’avís accessible', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ error: 'conflict' }, { status: 409 }))
  let callbacks = 0
  const component = renderInteractive({
    id: 7,
    hidden: false,
    onHidden: () => { callbacks++ },
    onUnhidden: () => { callbacks++ },
  })

  await component.button.props.onClick()
  const failed = component.rerender()

  assert.equal(callbacks, 0)
  assert.equal(failed.props.children[1].props.role, 'alert')
  assert.match(renderToStaticMarkup(failed), /Could not update submission\. Please try again\./)
})
