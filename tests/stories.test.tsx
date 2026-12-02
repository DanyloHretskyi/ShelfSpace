import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { act, createElement } from 'react'

test('Storybook catalog renders and its interaction checks pass in a DOM', async (t) => {
  const dom = new JSDOM(
    '<!doctype html><html><body><div id="root"></div></body></html>',
    { url: 'http://localhost', pretendToBeVisual: true },
  )
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLInputElement',
    'File',
    'FileReader',
    'FormData',
    'Event',
    'MouseEvent',
    'MutationObserver',
    'getComputedStyle',
  ])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: key === 'window' ? dom.window : dom.window[key],
    })
  Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
    configurable: true,
    value: true,
  })
  Object.defineProperties(dom.window.HTMLDialogElement.prototype, {
    showModal: {
      value(this: HTMLDialogElement) { this.setAttribute('open', '') },
    },
    close: {
      value(this: HTMLDialogElement) { this.removeAttribute('open') },
    },
  })
  const { createRoot } = await import('react-dom/client')
  const { MemoryRouter } = await import('react-router-dom')
  const { composeStories, setProjectAnnotations } = await import(
    '@storybook/react'
  )
  const { configure } = await import('@storybook/test')
  configure({
    asyncWrapper: async (callback) => {
      let result
      await act(async () => {
        result = await callback()
      })
      return result
    },
    eventWrapper: (callback) => {
      let result
      act(() => {
        result = callback()
      })
      return result
    },
  })
  setProjectAnnotations({
    decorators: [
      (Story, context) =>
        createElement(
          MemoryRouter,
          {
            initialEntries: [context.parameters.route ?? '/'],
            future: { v7_startTransition: true, v7_relativeSplatPath: true },
          },
          createElement(Story),
        ),
    ],
  })
  function storyFiles(directory: string): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const filename = path.join(directory, entry.name)
      return entry.isDirectory()
        ? storyFiles(filename)
        : filename.endsWith('.stories.tsx')
          ? [filename]
          : []
    })
  }
  const container = document.getElementById('root')!
  let count = 0
  try {
    for (const filename of storyFiles('src')) {
      const module = await import(pathToFileURL(path.resolve(filename)).href)
      const stories = composeStories(module)
      for (const [name, Story] of Object.entries(stories)) {
        await t.test(`${module.default.title}/${name}`, async () => {
          const root = createRoot(container)
          try {
            await act(async () => root.render(createElement(Story)))
            assert.ok(container.childElementCount > 0)
            await Story.play?.({ canvasElement: container })
          } finally {
            await act(async () => root.unmount())
          }
        })
        count++
      }
    }
    assert.ok(count > 0, 'No Storybook stories were found.')
  } finally {
    dom.window.close()
  }
})
