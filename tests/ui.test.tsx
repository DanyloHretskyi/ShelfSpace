import assert from 'node:assert/strict'
import test from 'node:test'
import { webcrypto } from 'node:crypto'
import { JSDOM } from 'jsdom'
import { act, createElement } from 'react'
import { flushSync } from 'react-dom'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../src/services/catalog'
import { InMemoryMockApi } from '../src/services/mock/mockApi'
import type { SearchQuery } from '../src/services/types'
import { sampleImageBase64 } from '../src/stories/fixtures'

const demoFollowers = 14
const demoFollowing = 14
const markoFollowerCount = 4
const markoFollowingCount = 4

test('Lab 2 flow and UX refinements work through the rendered application', async (t) => {
  const dom = new JSDOM(
    '<!doctype html><html><body><div id="root"></div></body></html>',
    { url: 'http://localhost/shelves/books/add', pretendToBeVisual: true },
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
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: webcrypto,
  })
  Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
    configurable: true,
    value: true,
  })
  globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(
    dom.window,
  )
  Object.defineProperties(dom.window.HTMLDialogElement.prototype, {
    showModal: {
      value(this: HTMLDialogElement) { this.setAttribute('open', '') },
    },
    close: {
      value(this: HTMLDialogElement) { this.removeAttribute('open') },
    },
  })
  dom.window.scrollTo = () => {}
  const { createRoot } = await import('react-dom/client')
  const { within, userEvent } = await import('@storybook/test')
  const { default: App } = await import('../src/app/App')
  const service = new InMemoryMockApi()
  const root = createRoot(document.getElementById('root')!)
  const canvas = within(document.body)
  const user = userEvent.setup({ document })
  const click = async (element: Element) => {
    await act(async () => {
      await user.click(element)
    })
  }
  const fill = async (label: string, value: string) => {
    const input = canvas.getByLabelText(label)
    await act(async () => {
      await user.clear(input)
      await user.type(input, value)
    })
  }
  const select = async (label: string, value: string) => {
    await act(async () => {
      await user.selectOptions(canvas.getByLabelText(label), value)
    })
  }
  const selectCategory = async (label: string, value: string) => {
    await click(canvas.getByRole('combobox', { name: label }))
    await click(within(canvas.getByRole('listbox', { name: label })).getByRole('option', { name: value }))
  }
  const submit = async (name: string | RegExp) =>
    click(canvas.getByRole('button', { name }))
  const link = async (name: string | RegExp) =>
    click(canvas.getByRole('link', { name }))
  const closeConnections = async () =>
    click(within(canvas.getByRole('dialog', { name: 'Connections' })).getByRole('button', { name: 'Close' }))
  try {
    await act(async () => root.render(createElement(App, { service })))
    await t.test(
      'private-route guard, invalid credentials, and manual demo login',
      async () => {
        assert.equal(dom.window.location.pathname, '/login')
        assert.ok(canvas.getByRole('heading', { name: 'Welcome back', level: 2 }))
        assert.ok(canvas.getByText('Learning prototype. Changes are saved in this browser.'))
        assert.ok(
          canvas.getByRole('heading', { name: /Every object has a story/ }),
        )
        assert.ok(
          canvas.getByText(
            /Create virtual shelves, share your favorite finds, and discover other collections/,
          ),
        )
        assert.ok(
          canvas.getByText(
            /Add photos and tags to your items, and save favorites from other collectors/,
          ),
        )
        assert.equal(canvas.queryByRole('heading', { name: 'Try the demo' }), null)
        assert.equal(
          canvas.queryByRole('button', { name: 'Fill demo credentials' }),
          null,
        )
        await fill('Email', DEMO_EMAIL)
        await fill('Password', 'wrong')
        await click(document.querySelector('button[type="submit"]')!)
        assert.ok(
          within(canvas.getByRole('alert')).getByText(
            'Check your email and password.',
          ),
        )
        assert.equal(
          canvas.getByLabelText('Email').getAttribute('aria-invalid'),
          'false',
        )
        assert.equal(canvas.queryByText('Check your account details.'), null)
        await fill('Password', DEMO_PASSWORD)
        await click(document.querySelector('button[type="submit"]')!)
        assert.equal(dom.window.location.pathname, '/profile')
        assert.ok(canvas.getByRole('heading', { name: 'Viktor Shchur' }))
        assert.equal(
          within(canvas.getByRole('navigation')).queryByRole('link', {
            name: 'My shelves',
          }),
          null,
        )
        const navigation = within(canvas.getByRole('navigation', { name: 'Main navigation' }))
        assert.equal(navigation.queryByRole('link', { name: 'Saved items' }), null)
        const tabs = within(canvas.getByRole('group', { name: 'Profile collection view' }))
        assert.deepEqual(
          tabs.getAllByRole('button').map((tab) => tab.textContent),
          ['Shelves · 3', 'Items · 30', 'Saved · 8'],
        )
        assert.ok(tabs.getByRole('button', { name: 'Shelves · 3', pressed: true }))
        const heading = canvas.getByRole('heading', { name: 'Viktor Shchur' })
        const header = within(heading.closest('.profile-header')!)
        assert.ok(header.getByRole('button', { name: `${demoFollowers} followers`, expanded: false }))
        assert.ok(header.getByRole('button', { name: `${demoFollowing} following`, expanded: false }))
      },
    )
    await t.test(
      'profile hierarchy, shelf creation, and predictable back navigation',
      async () => {
        assert.ok(canvas.getByRole('region', { name: 'Profile collection' }))
        assert.equal(
          canvas.queryByRole('link', { name: 'All shelves →' }),
          null,
        )
        assert.equal(canvas.queryByRole('link', { name: '+ Add item' }), null)
        await submit(/^Items ·/)
        assert.equal(
          canvas.queryByRole('button', { name: '+ Create shelf' }),
          null,
        )
        await link(/The Hobbit. Illustrated edition —/)
        assert.equal(dom.window.location.pathname, '/items/hobbit')
        const category = canvas.getByText('Books & Comics', {
          selector: '.item-category',
        })
        const itemTitle = 'The Hobbit. Illustrated edition'
        assert.equal(
          category.closest('.item-detail-header')?.nextElementSibling,
          canvas.getByRole('heading', { name: itemTitle, level: 1 }),
        )
        const tags = canvas.getByRole('list', { name: 'Tags' })
        assert.match(tags.previousElementSibling?.textContent ?? '', /Middle-earth/)
        assert.ok(within(tags).getAllByRole('listitem').length > 0)
        assert.equal(canvas.queryByText('Category'), null)
        assert.equal(canvas.queryByText('Tags'), null)
        assert.ok(
          canvas.getByRole('link', { name: 'Viktor Shchur, Collection owner' })
            .closest('.item-owner'),
        )
        const breadcrumb = within(
          canvas.getByRole('navigation', { name: 'Breadcrumb' }),
        )
        assert.deepEqual(
          breadcrumb.getAllByRole('link').map((entry) => entry.getAttribute('href')),
          ['/profile', '/shelves/books'],
        )
        assert.equal(
          breadcrumb.getByText(itemTitle).getAttribute('aria-current'),
          'page',
        )
        await click(breadcrumb.getByRole('link', { name: 'Stories on paper' }))
        assert.equal(dom.window.location.pathname, '/shelves/books')
        const shelfCard = within(canvas.getByRole('link', { name: /The Hobbit. Illustrated edition —/ }))
        assert.ok(shelfCard.getByRole('img', { name: '3 comments' }))
        assert.ok(shelfCard.getByRole('img', { name: '4 likes' }))
        assert.equal(canvas.queryByRole('button', { name: /Move .* (left|right)/ }), null)
        const shelfBreadcrumb = within(
          canvas.getByRole('navigation', { name: 'Breadcrumb' }),
        )
        assert.equal(
          shelfBreadcrumb.getByText('Stories on paper').getAttribute('aria-current'),
          'page',
        )
        await click(shelfBreadcrumb.getByRole('link', { name: 'Viktor Shchur' }))
        assert.equal(dom.window.location.pathname, '/profile')
        assert.equal(
          new URLSearchParams(dom.window.location.search).get('tab'),
          'shelves',
        )
        assert.equal(
          canvas
            .getByRole('button', { name: /^Shelves ·/ })
            .getAttribute('aria-pressed'),
          'true',
        )
        const viewControls = canvas.getByRole('group', {
          name: 'Profile collection view',
        })
        const createShelf = canvas.getByRole('button', {
          name: '+ Create shelf',
        })
        const sectionHeader = createShelf.closest('header')!
        assert.equal(viewControls.nextElementSibling, sectionHeader.parentElement)
        assert.ok(within(sectionHeader).getByRole('heading', { name: 'Shelves', level: 2 }))
        assert.ok(sectionHeader.nextElementSibling?.matches('.visual-grid'))
        await click(createShelf)
        assert.equal(createShelf.getAttribute('aria-expanded'), 'true')
        assert.equal(
          document.activeElement,
          canvas.getByLabelText('Shelf name *'),
        )
        await act(async () => user.keyboard('{Escape}'))
        assert.equal(createShelf.getAttribute('aria-expanded'), 'false')
        assert.equal(document.activeElement, createShelf)
        await click(createShelf)
        await fill('Shelf name *', 'Created from profile')
        await act(async () => {
          const file = new dom.window.File([Buffer.from(sampleImageBase64, 'base64')], 'cover.png', { type: 'image/png' })
          await user.upload(canvas.getByLabelText('Choose image file'), file)
          await new Promise((resolve) => setTimeout(resolve, 30))
        })
        assert.match(canvas.getByAltText('Item image preview').getAttribute('src')!, /^data:image\/png;base64,/)
        await submit('Create')
        assert.ok(canvas.getByRole('heading', { name: 'Created from profile' }))
        assert.ok(canvas.getByRole('link', { name: '+ Add item' }))
        await link('Viktor Shchur')
        const createdShelf = canvas.getByRole('link', { name: /Created from profile/ })
        assert.match(createdShelf.querySelector('img')!.getAttribute('src')!, /^data:image\/png;base64,/)
      },
    )
    await t.test(
      'quick item creation opens from profile Items and returns there after save or cancel',
      async () => {
        await submit(/^Items ·/)
        const viewControls = canvas.getByRole('group', {
          name: 'Profile collection view',
        })
        const addItem = canvas.getByRole('link', { name: '+ Add item' })
        const sectionHeader = addItem.closest('header')!
        assert.equal(viewControls.nextElementSibling, sectionHeader.parentElement)
        assert.ok(within(sectionHeader).getByRole('heading', { name: 'Items', level: 2 }))
        assert.ok(sectionHeader.nextElementSibling?.matches('.visual-grid'))
        await click(addItem)
        assert.equal(dom.window.location.pathname, '/profile/items/add')
        assert.ok(canvas.getByRole('heading', { name: 'Add item', level: 1 }))
        const itemName = canvas.getByLabelText('Name *') as HTMLInputElement
        assert.equal(itemName.maxLength, 50)
        assert.ok(canvas.getByText('Up to 50 characters.'))
        const shelf = canvas.getByLabelText('Shelf *') as HTMLSelectElement
        assert.equal(shelf.value, '')
        assert.equal(
          within(shelf).queryByRole('option', { name: 'Jazz after midnight' }),
          null,
        )
        assert.equal(canvas.queryByLabelText('Position'), null)
        await fill('Name *', 'Canceled profile draft')
        assert.equal(canvas.queryByRole('button', { name: '+ Add custom category' }), null)
        const category = canvas.getByRole('combobox', { name: 'Category *' })
        await click(category)
        assert.ok(canvas.getByRole('listbox', { name: 'Category *' }))
        await act(async () => user.keyboard('{Escape}'))
        assert.equal(canvas.queryByRole('listbox', { name: 'Category *' }), null)
        assert.equal(dom.window.location.pathname, '/profile/items/add')
        assert.equal(
          (canvas.getByLabelText('Name *') as HTMLInputElement).value,
          'Canceled profile draft',
        )
        await act(async () => user.keyboard('{Escape}'))
        assert.equal(dom.window.location.href, 'http://localhost/profile?tab=items')
        const cancelToast = canvas.getByRole('status')
        assert.ok(cancelToast.classList.contains('toast-neutral'))
        assert.ok(
          within(cancelToast).getByText('Changes canceled. No item was saved.'),
        )
        assert.equal(
          canvas.queryByRole('link', { name: /Canceled profile draft/ }),
          null,
        )

        await link('+ Add item')
        await submit('Image URL')
        await fill('Image URL', '/images/books.svg')
        await fill('Name *', 'Quick profile item')
        await selectCategory('Category *', 'Books & Comics')
        await submit('Save item')
        assert.equal(dom.window.location.pathname, '/profile/items/add')
        assert.equal(
          canvas.getByLabelText('Shelf *').getAttribute('aria-invalid'),
          'true',
        )

        const shelfOption = canvas.getByRole('option', {
          name: 'Created from profile',
        }) as HTMLOptionElement
        await select('Shelf *', shelfOption.value)
        await submit('Save item')
        assert.equal(dom.window.location.href, 'http://localhost/profile?tab=items')
        const savedMessage = '“Quick profile item” added to your collection.'
        const successToast = canvas.getByRole('status')
        assert.ok(successToast.classList.contains('toast-success'))
        assert.ok(within(successToast).getByText(savedMessage))
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 3000))
        })
        assert.equal(canvas.queryByText(savedMessage), null)

        const actions = within(
          canvas.getByRole('group', { name: 'Actions for Quick profile item' }),
        )
        await click(actions.getByRole('link', { name: 'Edit Quick profile item' }))
        assert.equal((canvas.getByLabelText('Name *') as HTMLInputElement).maxLength, 50)
        const description = canvas.getByLabelText('Description (optional)')
        assert.equal((description as HTMLTextAreaElement).value, '')
        await fill('Description (optional)', 'Edited from the profile.')
        await submit('Save changes')
        assert.equal(dom.window.location.href, 'http://localhost/profile?tab=items')
        assert.ok(
          within(canvas.getByRole('status')).getByText('Item “Quick profile item” updated.'),
        )

        await submit('Delete Quick profile item')
        await click(within(canvas.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
        assert.equal(canvas.queryByRole('dialog'), null)
        await link(/Quick profile item —/)
        assert.equal(canvas.queryByRole('list', { name: 'Tags' }), null)
        const breadcrumb = within(
          canvas.getByRole('navigation', { name: 'Breadcrumb' }),
        )
        assert.equal(
          breadcrumb
            .getByRole('link', { name: 'Created from profile' })
            .getAttribute('href'),
          `/shelves/${shelfOption.value}`,
        )
      },
    )
    await t.test(
      'owners can confirm deletion from item details, shelf cards, and profile cards',
      async () => {
        const itemActions = canvas.getByRole('group', { name: 'Item actions' })
        const header = itemActions.closest('.item-detail-header')!
        assert.equal(itemActions.parentElement, header)
        assert.ok(header.querySelector(':scope > .item-category'))
        assert.ok(header.querySelector(':scope > .text-caption'))
        assert.equal(header.nextElementSibling, canvas.getByRole('heading', { name: 'Quick profile item' }))
        const editItem = canvas.getByRole('link', { name: 'Edit item' })
        const deleteItem = canvas.getByRole('button', { name: 'Delete item' })
        for (const control of [editItem, deleteItem]) {
          assert.ok(itemActions.contains(control))
          assert.ok(control.querySelector('svg'))
          assert.equal(control.textContent, '')
        }
        await click(deleteItem)
        const dialog = within(canvas.getByRole('dialog', { name: 'Delete item?' }))
        const cancel = dialog.getByRole('button', { name: 'Cancel' })
        assert.equal(document.activeElement, cancel)
        await click(cancel)
        assert.equal(canvas.queryByRole('dialog'), null)
        assert.equal(document.activeElement, deleteItem)
        assert.ok(canvas.getByRole('heading', { name: 'Quick profile item' }))

        await click(deleteItem)
        await click(within(canvas.getByRole('dialog')).getByRole('button', { name: 'Delete item' }))
        assert.ok(canvas.getByRole('heading', { name: 'Created from profile' }))
        assert.equal(canvas.queryByRole('link', { name: /Quick profile item —/ }), null)
        assert.ok(canvas.getByText('Item “Quick profile item” deleted.'))

        await link('+ Add item')
        await submit('Image URL')
        await fill('Image URL', '/images/books.svg')
        await fill('Name *', 'Shelf actions item')
        await selectCategory('Category *', 'Books & Comics')
        await submit('Save item')
        const newItemCard = within(canvas.getByRole('link', { name: /Shelf actions item —/ }))
        assert.ok(newItemCard.getByRole('img', { name: '0 comments' }))
        assert.ok(newItemCard.getByRole('img', { name: '0 likes' }))
        const actions = within(
          canvas.getByRole('group', { name: 'Actions for Shelf actions item' }),
        )
        assert.equal(canvas.queryByRole('group', { name: 'Organize Shelf actions item' }), null)
        const edit = actions.getByRole('link', { name: 'Edit Shelf actions item' })
        const remove = actions.getByRole('button', { name: 'Delete Shelf actions item' })
        for (const control of [edit, remove]) {
          assert.ok(control.querySelector('svg'))
        }
        const overflow = actions.getByRole('button', { name: 'Item actions for Shelf actions item' })
        await click(overflow)
        assert.equal(overflow.getAttribute('aria-expanded'), 'true')
        assert.equal(document.activeElement, edit)
        await act(async () => user.keyboard('{Escape}'))
        assert.equal(overflow.getAttribute('aria-expanded'), 'false')
        assert.equal(document.activeElement, overflow)
        await click(overflow)
        await click(remove)
        await click(within(canvas.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
        assert.equal(overflow.getAttribute('aria-expanded'), 'false')
        assert.equal(document.activeElement, overflow)
        await click(edit)
        assert.ok(canvas.getByRole('heading', { name: 'Edit item' }))
        await act(async () => user.keyboard('{Escape}'))
        await submit('Delete Shelf actions item')
        await click(within(canvas.getByRole('dialog')).getByRole('button', { name: 'Delete item' }))
        assert.ok(canvas.getByRole('heading', { name: 'Created from profile' }))
        assert.equal(canvas.queryByRole('link', { name: /Shelf actions item —/ }), null)
        assert.ok(canvas.getByText('Item “Shelf actions item” deleted.'))
        assert.equal(document.activeElement, canvas.getByRole('button', { name: 'Edit shelf' }))

        await link('Profile')
        await submit(/^Items ·/)
        await link('+ Add item')
        await submit('Image URL')
        await fill('Image URL', '/images/books.svg')
        await fill('Name *', 'Profile actions item')
        await select('Shelf *', 'books')
        await selectCategory('Category *', 'Books & Comics')
        await submit('Save item')
        await submit('Delete Profile actions item')
        await click(within(canvas.getByRole('dialog')).getByRole('button', { name: 'Delete item' }))
        assert.equal(dom.window.location.href, 'http://localhost/profile?tab=items')
        assert.equal(canvas.queryByRole('link', { name: /Profile actions item —/ }), null)
        const toast = canvas.getByRole('status')
        assert.ok(toast.classList.contains('toast-success'))
        assert.ok(within(toast).getByText('Item “Profile actions item” deleted.'))
        assert.equal(document.activeElement, canvas.getByRole('button', { name: /^Items ·/ }))
      },
    )
    await t.test(
      'empty submit stays on form and cancel shows a temporary neutral message',
      async () => {
        // The retained all-shelves route is available when explicitly opened.
        await act(async () => {
          dom.window.history.pushState({}, '', '/shelves')
          dom.window.dispatchEvent(new dom.window.PopStateEvent('popstate'))
        })
        assert.equal(canvas.queryByRole('link', { name: '+ Add item' }), null)
        await link('Stories on paper, 11 items')
        await link('+ Add item')
        await submit('Save item')
        assert.equal(canvas.queryByRole('alert'), null)
        for (const label of ['Choose image file', 'Name *', 'Category *']) {
          const field = canvas.getByLabelText(label)
          assert.equal(field.getAttribute('aria-invalid'), 'true')
          assert.ok(document.getElementById(field.getAttribute('aria-describedby')!))
        }
        assert.equal(
          canvas.getByLabelText('Description (optional)').getAttribute('aria-invalid'),
          'false',
        )
        await act(async () => {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
        })
        assert.equal(document.activeElement, canvas.getByLabelText('Choose image file'))
        await fill('Name *', 'Unsaved draft')
        await submit('Cancel')
        const cancelMessage = 'Changes canceled. No item was saved.'
        const toast = canvas.getByRole('status')
        assert.ok(within(toast).getByText(cancelMessage))
        assert.ok(toast.classList.contains('toast-neutral'))
        assert.equal(canvas.queryByRole('alert'), null)
        assert.equal(
          canvas.queryByRole('link', { name: /Unsaved draft/ }),
          null,
        )
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 3000))
        })
        assert.equal(canvas.queryByText(cancelMessage), null)

        await link('Viktor Shchur')
        await act(async () => {
          await new Promise<void>((resolve) => {
            dom.window.addEventListener('popstate', () => resolve(), { once: true })
            dom.window.history.back()
          })
        })
        assert.equal(
          dom.window.location.pathname,
          '/shelves/books',
        )
        assert.equal(canvas.queryByText(cancelMessage), null)
      },
    )
    let newShelfId = ''
    await t.test(
      'inline shelf creation and keyboard category selection save an item with optional tags omitted',
      async () => {
        await link('+ Add item')
        await submit('Image URL')
        await fill('Image URL', '/images/books.svg')
        assert.ok(canvas.getByAltText('Item image preview'))
        assert.equal(canvas.queryByLabelText('Choose image file'), null)
        await fill('Name *', 'UX test item')
        await fill('Description (optional)', 'A favorite find.')
        await submit('+ Create new shelf')
        await fill('Shelf name *', 'UX test shelf')
        await submit('Create')
        const shelfSelect = canvas.getByLabelText(
          'Shelf *',
        ) as HTMLSelectElement
        newShelfId = shelfSelect.value
        assert.equal(
          shelfSelect.selectedOptions[0].textContent,
          'UX test shelf',
        )
        const category = canvas.getByRole('combobox', { name: 'Category *' })
        await act(async () => user.type(category, 'cards'))
        const matches = within(canvas.getByRole('listbox', { name: 'Category *' }))
        assert.equal(matches.getAllByRole('option').length, 1)
        assert.ok(matches.getByRole('option', { name: 'Trading Cards' }))
        await act(async () => user.keyboard('{Enter}'))
        assert.equal(dom.window.location.pathname, '/shelves/books/add')
        assert.equal(
          (category as HTMLInputElement).value,
          'Trading Cards',
        )
        await submit('Save item')
        assert.equal(dom.window.location.pathname, `/shelves/${newShelfId}`)
        const toast = canvas.getByRole('status')
        assert.ok(toast.classList.contains('toast-success'))
        assert.ok(
          within(toast).getByText('Item “UX test item” added to the shelf.'),
        )
        assert.ok(
          canvas.getByRole('link', { name: /UX test item — Trading Cards/ }),
        )
      },
    )
    await t.test(
      'item editing, shelf settings, and both ordering controls save their changes',
      async (editTest) => {
        await link(/UX test item — Trading Cards/)
        await link('Edit item')
        assert.equal(canvas.queryByRole('button', { name: '+ Add custom category' }), null)
        assert.equal((canvas.getByRole('combobox', { name: 'Category *' }) as HTMLInputElement).value, 'Trading Cards')
        await selectCategory('Category *', 'Cameras')
        await fill('Description (optional)', 'Updated shelf notes.')
        await submit('Save changes')
        assert.ok(canvas.getByRole('link', { name: /UX test item — Cameras/ }))
        const toast = canvas.getByRole('status')
        assert.ok(toast.classList.contains('toast-success'))
        assert.ok(within(toast).getByText('Item “UX test item” updated.'))
        await link('+ Add item')
        await fill('Name *', 'Uploaded item')
        await selectCategory('Category *', 'Books & Comics')
        const file = new dom.window.File(
          [Buffer.from(sampleImageBase64, 'base64')],
          'photo.png',
          { type: 'image/png' },
        )
        await act(async () => {
          await user.upload(canvas.getByLabelText('Choose image file'), file)
          await new Promise((resolve) => setTimeout(resolve, 30))
        })
        assert.match(
          canvas.getByAltText('Item image preview').getAttribute('src')!,
          /^data:image\/png;base64,/,
        )
        assert.equal(canvas.queryByLabelText('Image URL'), null)
        await submit('Save item')
        assert.ok(canvas.getByRole('link', { name: /Uploaded item —/ }))
        assert.equal(canvas.queryByRole('button', { name: /Move .* (left|right)/ }), null)
        const editShelf = canvas.getByRole('button', { name: 'Edit shelf' })
        // Match the browser committing React's update before the click's default action.
        document.addEventListener('click', () => flushSync(() => {}), { once: true })
        await act(async () => editShelf.click())
        assert.ok(canvas.getByRole('heading', { name: 'UX test shelf', level: 1 }))
        const settings = within(canvas.getByRole('form', { name: 'Shelf settings' }))
        assert.equal((settings.getByLabelText('Shelf name') as HTMLInputElement).value, 'UX test shelf')
        assert.ok(settings.getByLabelText('Shelf description'))
        assert.ok(settings.getByRole('group', { name: 'Shelf image (optional)' }))
        assert.equal(canvas.getAllByRole('spinbutton', { name: /^Position of / }).length, 2)
        await fill('Shelf name', 'Renamed UX test shelf')
        await fill('Shelf description', 'Saved shelf description.')
        await submit('Image URL')
        await fill('Image URL', '/images/forest.svg')
        const saveShelf = canvas.getByRole('button', { name: 'Save changes' })
        assert.ok(saveShelf.classList.contains('button-primary'))
        await click(saveShelf)
        assert.ok(canvas.getByRole('heading', { name: 'Renamed UX test shelf', level: 1 }))
        assert.ok(canvas.getByText('Saved shelf description.', { selector: '.shelf-heading p' }))
        assert.equal(document.querySelector('.shelf-cover')?.getAttribute('src'), '/images/forest.svg')
        assert.deepEqual(
          canvas.getAllByRole('spinbutton', { name: /^Position of / }).map((input) => (input as HTMLInputElement).value),
          ['1', '2'],
        )
        const storedOrder = async () => (await service.getItems(newShelfId)).map(({ name }) => name)
        assert.equal((saveShelf as HTMLButtonElement).disabled, true)
        await submit('Move Uploaded item left')
        assert.equal((saveShelf as HTMLButtonElement).disabled, false)
        assert.deepEqual(await storedOrder(), ['UX test item', 'Uploaded item'])
        const cards = Array.from(
          document.querySelectorAll('.visual-grid .visual-card'),
        )
        assert.match(cards[0].getAttribute('aria-label')!, /Uploaded item/)
        assert.equal(
          (
            canvas.getByRole('button', {
              name: 'Move Uploaded item left',
            }) as HTMLButtonElement
          ).disabled,
          true,
        )
        const beforeSave = await service.getItems(newShelfId)
        const staleRead = editTest.mock.method(service, 'getItems', async () => beforeSave)
        try {
          await click(saveShelf)
          assert.match(
            document.querySelector('.visual-grid .visual-card')?.getAttribute('aria-label') ?? '',
            /Uploaded item/,
          )
        } finally {
          staleRead.mock.restore()
        }
        assert.deepEqual(await storedOrder(), ['Uploaded item', 'UX test item'])
        assert.equal((saveShelf as HTMLButtonElement).disabled, true)

        await submit('Move Uploaded item right')
        assert.equal(
          (
            canvas.getByRole('button', {
              name: 'Move Uploaded item right',
            }) as HTMLButtonElement
          ).disabled,
          true,
        )
        await fill('Position of Uploaded item', '0')
        await act(async () => user.keyboard('{Enter}'))
        assert.equal((canvas.getByRole('spinbutton', { name: 'Position of Uploaded item' }) as HTMLInputElement).value, '2')
        await fill('Position of Uploaded item', '1')
        await act(async () => user.keyboard('{Enter}'))
        assert.equal((saveShelf as HTMLButtonElement).disabled, true)
        await fill('Position of Uploaded item', '2')
        assert.equal((saveShelf as HTMLButtonElement).disabled, false)
        await click(saveShelf)
        assert.deepEqual(await storedOrder(), ['UX test item', 'Uploaded item'])

        await fill('Position of Uploaded item', '1')
        await act(async () => user.keyboard('{Enter}'))
        await fill('Shelf description', 'Saved by Done editing.')
        await submit('Done editing')
        assert.equal((await service.getShelf(newShelfId))?.description, 'Saved by Done editing.')
        assert.deepEqual(await storedOrder(), ['Uploaded item', 'UX test item'])
        assert.equal(canvas.queryByRole('spinbutton', { name: /^Position of / }), null)
        assert.equal(canvas.queryByRole('group', { name: 'Shelf image (optional)' }), null)
        assert.equal(canvas.queryByRole('button', { name: /Move .* (left|right)/ }), null)
        await submit('Edit shelf')
        await submit('Move Uploaded item right')
        await fill('Shelf name', 'Discard this title')
        await click(within(canvas.getByRole('form', { name: 'Shelf settings' })).getByRole('button', { name: 'Cancel' }))
        assert.ok(canvas.getByRole('heading', { name: 'Renamed UX test shelf', level: 1 }))
        assert.equal(canvas.queryByRole('form', { name: 'Shelf settings' }), null)
        assert.deepEqual(await storedOrder(), ['Uploaded item', 'UX test item'])
        assert.match(
          document
            .querySelector('.visual-grid .visual-card')!
            .getAttribute('aria-label')!,
          /Uploaded item/,
        )
        await link(/Uploaded item —/)
        const itemHeading = canvas.getByRole('heading', { name: 'Uploaded item' })
        assert.equal(itemHeading.parentElement?.querySelector(':scope > p'), null)
        const breadcrumb = within(
          canvas.getByRole('navigation', { name: 'Breadcrumb' }),
        )
        await click(breadcrumb.getByRole('link', { name: 'Renamed UX test shelf' }))
        assert.equal(canvas.queryByRole('button', { name: /Move .* (left|right)/ }), null)
        assert.match(
          document
            .querySelector('.visual-grid .visual-card')!
            .getAttribute('aria-label')!,
          /Uploaded item/,
        )
      },
    )
    await t.test('Profile sorts each section without refetching or changing shelf order', async (sortTest) => {
      const originalOrder = (await service.getItems('books')).map(({ id }) => id)
      const getItemCounts = service.getItemCounts.bind(service)
      const countRequests = sortTest.mock.method(service, 'getItemCounts', getItemCounts)
      await link('Profile')
      await submit(/^Shelves ·/)
      const section = canvas.getByRole('region', { name: 'Profile collection' })
      const titles = () => within(section).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
      const sortButton = (name: string) => within(section).getByRole('button', { name })
      const sortMenu = (name: string) => within(section).getByRole('menu', { name })
      async function chooseSort(name: string, option: string) {
        await click(sortButton(name))
        await click(within(sortMenu(name)).getByRole('menuitemradio', { name: option }))
        assert.equal(document.activeElement, sortButton(name))
      }
      async function assertSort(name: string, option: string) {
        await click(sortButton(name))
        assert.ok(within(sortMenu(name)).getByRole('menuitemradio', { name: option, checked: true }))
        await act(async () => user.keyboard('{Escape}'))
        assert.equal(document.activeElement, sortButton(name))
      }
      assert.equal(canvas.queryByRole('searchbox'), null)
      assert.equal(within(section).queryByRole('textbox'), null)
      assert.equal(within(section).queryByRole('combobox'), null)
      const sortShelves = sortButton('Sort shelves')
      assert.ok(sortShelves.querySelector('svg'))
      assert.equal(sortShelves.getAttribute('title'), 'Sort shelves')
      assert.equal(sortShelves.getAttribute('aria-expanded'), 'false')
      sortShelves.focus()
      await act(async () => user.keyboard('{Enter}'))
      const currentSort = within(sortMenu('Sort shelves')).getByRole('menuitemradio', { name: 'Newest first', checked: true })
      assert.match(currentSort.textContent ?? '', /✓/)
      assert.equal(document.activeElement, currentSort)
      assert.equal(titles()[0], 'Renamed UX test shelf')
      await act(async () => user.keyboard('{ArrowDown}{Enter}'))
      assert.equal(document.activeElement, sortShelves)
      assert.equal(sortShelves.getAttribute('aria-expanded'), 'false')
      assert.equal(titles()[0], 'Stories on paper')
      await chooseSort('Sort shelves', 'Name A–Z')
      assert.equal(titles()[0], 'Created from profile')
      await chooseSort('Sort shelves', 'Name Z–A')
      assert.equal(titles()[0], 'Warm sounds')
      await chooseSort('Sort shelves', 'Most items')
      assert.equal(titles()[0], 'Stories on paper')
      await click(sortShelves)
      await click(within(section).getByRole('heading', { name: 'Shelves', level: 2 }))
      assert.equal(within(section).queryByRole('menu'), null)
      const firstShelf = within(section).getAllByRole('link')[0]
      assert.equal(firstShelf.getAttribute('aria-label'), 'Stories on paper, 11 items')
      assert.equal(firstShelf.querySelector('.shelf-card-count')?.textContent, '11')
      assert.equal(within(canvas.getByRole('group', { name: 'Profile collection view' })).queryByRole('button', { name: /^Sort/ }), null)
      const readRequests = sortTest.mock.method(service, 'getItems', service.getItems.bind(service))
      await submit(/^Items ·/)
      const countsBeforeSort = countRequests.mock.callCount()
      await assertSort('Sort items', 'Newest first')
      assert.equal(titles()[0], 'Uploaded item')
      await chooseSort('Sort items', 'Oldest first')
      assert.equal(titles()[0], 'Miles Davis — Kind of Blue')
      await chooseSort('Sort items', 'Name A–Z')
      assert.equal(titles()[0], 'Aerial contact sheet')
      await chooseSort('Sort items', 'Name Z–A')
      assert.equal(titles()[0], 'UX test item')
      assert.equal(countRequests.mock.callCount(), countsBeforeSort)
      assert.equal(readRequests.mock.callCount(), 0)
      await submit(/^Saved ·/)
      assert.ok(within(section).getByRole('heading', { name: 'Saved items', level: 2 }))
      await assertSort('Sort saved items', 'Newest first')
      assert.equal(titles()[0], 'Bill Evans Trio — Waltz for Debby')
      await chooseSort('Sort saved items', 'Oldest first')
      assert.equal(titles()[0], 'Film camera, 1978')
      await submit(/^Items ·/)
      await assertSort('Sort items', 'Name Z–A')
      assert.equal(titles()[0], 'UX test item')
      assert.deepEqual((await service.getItems('books')).map(({ id }) => id), originalOrder)
    })
    await t.test(
      'Search logo target and independently collapsible loaded result groups',
      async () => {
        await link('ShelfSpace')
        assert.equal(dom.window.location.pathname, '/explore')
        assert.equal(
          canvas.queryByRole('button', { name: '+ Add custom category' }),
          null,
        )
        const items = canvas.getByRole('button', { name: /^Items \(/ })
        const shelves = canvas.getByRole('button', { name: /^Shelves \(/ })
        const collectors = canvas.getByRole('button', {
          name: /^Collectors \(/,
        })
        for (const toggle of [items, shelves, collectors])
          assert.equal(toggle.getAttribute('aria-expanded'), 'true')
        const itemsContent = document.getElementById(
          items.getAttribute('aria-controls')!,
        )!
        const retainedCard = itemsContent.querySelector('.card')
        const originalUrl = dom.window.location.href
        await click(items)
        assert.equal(items.getAttribute('aria-expanded'), 'false')
        assert.equal(itemsContent.hidden, true)
        assert.equal(itemsContent.querySelector('.card'), retainedCard)
        assert.equal(shelves.getAttribute('aria-expanded'), 'true')
        await click(collectors)
        assert.equal(collectors.getAttribute('aria-expanded'), 'false')
        await click(collectors)
        assert.equal(collectors.getAttribute('aria-expanded'), 'true')
        assert.equal(items.getAttribute('aria-expanded'), 'false')
        assert.equal(dom.window.location.href, originalUrl)
        await click(items)
        const collectorResults = within(
          document.getElementById(collectors.getAttribute('aria-controls')!)!,
        )
        assert.equal(
          collectorResults.queryByRole('button', { name: 'Follow Viktor Shchur' }),
          null,
        )
        const followMarko = collectorResults.getByRole('button', {
          name: 'Follow Marko Lisovyi',
          pressed: false,
        })
        await click(followMarko)
        assert.equal(followMarko.getAttribute('aria-pressed'), 'true')
        assert.ok(collectorResults.getByRole('link', {
          name: `Marko Lisovyi, ${markoFollowerCount + 1} followers`,
        }))
        await click(followMarko)
        const cancelUnfollow = within(
          canvas.getByRole('dialog', { name: 'Unfollow Marko Lisovyi?' }),
        ).getByRole('button', { name: 'Cancel' })
        assert.equal(document.activeElement, cancelUnfollow)
        await click(cancelUnfollow)
        assert.equal(document.activeElement, followMarko)
        assert.equal(followMarko.getAttribute('aria-pressed'), 'true')
        assert.equal(dom.window.location.href, originalUrl)
        await link('Profile')
        await submit(/^Items ·/)
        const content = canvas.getByRole('region', { name: 'Profile collection' })
        const itemsTab = canvas.getByRole('button', { name: /^Items ·/, pressed: true })
        await submit(`${demoFollowing + 1} following`)
        assert.equal(dom.window.location.search, '?tab=items&connections=following')
        assert.equal(itemsTab.getAttribute('aria-pressed'), 'true')
        assert.ok(within(content).getByRole('link', { name: '+ Add item' }))
        const followingDialog = within(canvas.getByRole('dialog', { name: 'Connections' }))
        const closeFollowing = followingDialog.getByRole('button', { name: 'Close' })
        assert.equal(document.activeElement, closeFollowing)
        const following = within(followingDialog.getByRole('list', { name: 'Following' }))
        await click(following.getByRole('button', { name: 'Follow Marko Lisovyi', pressed: true }))
        assert.ok(following.getByRole('link', { name: 'Marko Lisovyi' }))
        await click(
          within(canvas.getByRole('dialog', { name: 'Unfollow Marko Lisovyi?' }))
            .getByRole('button', { name: 'Unfollow' }),
        )
        assert.equal(following.queryByRole('link', { name: 'Marko Lisovyi' }), null)
        assert.equal(document.activeElement, closeFollowing)
        await click(closeFollowing)
        assert.equal(canvas.queryByRole('dialog', { name: 'Connections' }), null)
        assert.equal(document.activeElement, canvas.getByRole('button', { name: `${demoFollowing} following`, expanded: false }))
        const followersTrigger = canvas.getByRole('button', { name: `${demoFollowers} followers` })
        await click(followersTrigger)
        const followersDialog = canvas.getByRole('dialog', { name: 'Connections' })
        const followers = within(within(followersDialog).getByRole('list', { name: 'Followers' }))
        const followBack = followers.getByRole('button', {
          name: 'Follow Marko Lisovyi',
          pressed: false,
        })
        await click(followBack)
        assert.equal(followBack.getAttribute('aria-pressed'), 'true')
        assert.ok(canvas.getByRole('button', { name: `${demoFollowing + 1} following`, expanded: false }))
        await click(followBack)
        await submit('Unfollow')
        assert.equal(followBack.getAttribute('aria-pressed'), 'false')
        await act(async () => {
          followersDialog.dispatchEvent(new dom.window.Event('cancel', { cancelable: true }))
        })
        assert.equal(canvas.queryByRole('dialog', { name: 'Connections' }), null)
        assert.equal(document.activeElement, followersTrigger)
        assert.ok(canvas.getByRole('button', { name: /^Items ·/, pressed: true }))
        assert.equal(dom.window.location.search, '?tab=items')
        await submit(/^Shelves ·/)
        await link('Renamed UX test shelf, 2 items')
      },
    )
    await t.test(
      'saved items, reactions, comments, search, and following remain functional',
      async () => {
        await link(/UX test item —/)
        const save = canvas.getByRole('button', { name: 'Save', pressed: false })
        const bookmark = save.querySelector('svg path')?.getAttribute('d')
        assert.ok(bookmark)
        assert.equal(save.querySelector('svg')?.getAttribute('fill'), 'none')
        await click(save)
        const saved = canvas.getByRole('button', { name: 'Saved', pressed: true })
        assert.equal(
          saved.querySelector('svg path')?.getAttribute('d'),
          bookmark,
        )
        assert.equal(saved.querySelector('svg')?.getAttribute('fill'), 'currentColor')
        await submit(/♡ Like/)
        const emptyComments = within(
          canvas.getByRole('region', { name: 'Comments · 0' }),
        )
        assert.ok(
          emptyComments.getByText('Be the first to comment.').closest('.empty-compact'),
        )
        await fill('Your comment', 'A carefully kept find.')
        await submit('Add comment')
        const comments = within(
          canvas.getByRole('region', { name: 'Comments · 1' }),
        )
        assert.ok(comments.getByText('A carefully kept find.'))
        assert.equal(comments.queryByText('Be the first to comment.'), null)
        await click(within(canvas.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'Renamed UX test shelf' }))
        const shelfCard = within(canvas.getByRole('link', { name: /UX test item —/ }))
        assert.ok(shelfCard.getByRole('img', { name: '1 comment' }))
        assert.ok(shelfCard.getByRole('img', { name: '1 like' }))
        assert.ok(canvas.getByRole('group', { name: 'Actions for UX test item' }))
        await link('Search')
        await fill('Search', 'UX test item')
        await submit('Search')
        const searchCard = canvas.getByRole('link', { name: /UX test item —/ })
        assert.ok(within(searchCard).getByRole('img', { name: '1 comment' }))
        assert.ok(within(searchCard).getByRole('img', { name: '1 like' }))
        const searchUrl = dom.window.location.href
        const searchBookmark = canvas.getByRole('button', {
          name: 'Save UX test item',
          pressed: true,
        })
        await act(async () => {
          searchCard.focus()
          await user.tab()
        })
        assert.equal(document.activeElement, searchBookmark)
        await act(async () => user.keyboard('{Enter}'))
        assert.equal(searchBookmark.getAttribute('aria-pressed'), 'false')
        assert.equal(searchBookmark.querySelector('svg')?.getAttribute('fill'), 'none')
        await act(async () => user.keyboard('{Enter}'))
        assert.equal(searchBookmark.getAttribute('aria-pressed'), 'true')
        assert.equal(dom.window.location.href, searchUrl)
        assert.equal(canvas.getByRole('link', { name: /UX test item —/ }), searchCard)
        await link('Profile')
        await submit(/^Items ·/)
        const profileCard = canvas.getByRole('link', { name: /UX test item —/ })
        const profileCounts = within(profileCard.querySelector('.visual-card-counts')!)
        assert.ok(profileCounts.getByRole('img', { name: '1 comment' }))
        assert.ok(profileCounts.getByRole('img', { name: '1 like' }))
        await submit('Saved · 9')
        assert.equal(dom.window.location.href, 'http://localhost/profile?tab=saved')
        const savedHeading = canvas.getByRole('heading', { name: 'Saved items', level: 2 })
        const viewControls = canvas.getByRole('group', { name: 'Profile collection view' })
        const sectionHeader = savedHeading.closest('header')!
        assert.equal(viewControls.nextElementSibling, sectionHeader.parentElement)
        assert.ok(sectionHeader.nextElementSibling?.matches('.visual-grid'))
        assert.equal(canvas.queryByRole('button', { name: '+ Create shelf' }), null)
        assert.equal(canvas.queryByRole('link', { name: '+ Add item' }), null)
        const savedCard = canvas.getByRole('link', { name: /UX test item —/ })
        const savedCounts = within(savedCard.querySelector('.visual-card-counts')!)
        assert.ok(savedCounts.getByRole('img', { name: '1 comment' }))
        assert.ok(savedCounts.getByRole('img', { name: '1 like' }))
        assert.equal(canvas.queryByRole('group', { name: /^Actions for / }), null)
        const savedBookmark = savedCard.querySelector('.visual-card-bookmark svg')
        assert.equal(
          savedBookmark?.querySelector('path')?.getAttribute('d'),
          bookmark,
        )
        assert.equal(
          savedBookmark?.getAttribute('fill'),
          'currentColor',
        )
        await click(savedCard)
        await submit('Saved')
        await act(async () => {
          dom.window.history.pushState({}, '', '/saved')
          dom.window.dispatchEvent(new dom.window.PopStateEvent('popstate'))
        })
        assert.equal(dom.window.location.href, 'http://localhost/profile?tab=saved')
        assert.ok(canvas.getByRole('button', { name: 'Saved · 8', pressed: true }))
        assert.equal(canvas.queryByRole('link', { name: /UX test item —/ }), null)
        await link('Search')
        await act(async () => {
          dom.window.history.pushState({}, '', '/profile?tab=saved&connections=followers')
          dom.window.dispatchEvent(new dom.window.PopStateEvent('popstate'))
        })
        await closeConnections()
        assert.equal(dom.window.location.search, '?tab=saved')
        assert.ok(canvas.getByRole('button', { name: 'Saved · 8', pressed: true }))
        await link('Search')
        await fill('Search', 'Coltrane')
        await submit('Search')
        await link(/John Coltrane — Blue Train —/)
        assert.equal(canvas.queryByRole('link', { name: 'Edit item' }), null)
        assert.equal(canvas.queryByRole('button', { name: 'Delete item' }), null)
        await link('Marko Lisovyi, Collection owner')
        const publicTabs = canvas.getByRole('group', { name: 'Profile collection view' })
        const publicPanel = canvas.getByRole('region', { name: 'Profile collection' })
        assert.equal(publicTabs.nextElementSibling, publicPanel)
        assert.deepEqual(
          within(publicTabs).getAllByRole('button').map((tab) => tab.textContent),
          ['Shelves · 1', 'Items · 1'],
        )
        assert.ok(within(publicPanel).getByRole('heading', { name: 'Shelves', level: 2 }))
        assert.equal(within(publicPanel).queryByRole('button', { name: /^Delete shelf / }), null)
        const publicHeading = canvas.getByRole('heading', { name: 'Marko Lisovyi', level: 1 })
        const publicHeader = within(publicHeading.closest('.profile-header')!)
        assert.ok(publicHeader.getByRole('button', {
          name: `${markoFollowerCount} followers`, expanded: false,
        }))
        const followingTrigger = publicHeader.getByRole('button', {
          name: `${markoFollowingCount} following`, expanded: false,
        })
        await click(followingTrigger)
        const connections = canvas.getByRole('dialog', { name: 'Connections' })
        const markoFollowing = within(canvas.getByRole('list', { name: 'Following' }))
        assert.ok(markoFollowing.getByRole('link', { name: 'Viktor Shchur' }))
        assert.equal(
          markoFollowing.queryByRole('button', { name: 'Follow Viktor Shchur' }),
          null,
        )
        const connectionTabs = within(within(connections).getByRole('group', { name: 'Connection views' }))
        assert.ok(connectionTabs.getByRole('button', { name: 'Following', pressed: true }))
        await click(connectionTabs.getByRole('button', { name: 'Followers', pressed: false }))
        assert.equal(canvas.getByRole('dialog', { name: 'Connections' }), connections)
        assert.ok(connectionTabs.getByRole('button', { name: 'Followers', pressed: true }))
        assert.equal(dom.window.location.search, '?connections=following')
        await closeConnections()
        assert.equal(document.activeElement, followingTrigger)
        await submit(`${markoFollowerCount} followers`)
        assert.equal(dom.window.location.search, '?connections=followers')
        const markoFollowers = within(canvas.getByRole('list', { name: 'Followers' }))
        assert.ok(markoFollowers.getByRole('link', { name: 'Sofia Melnyk' }))
        assert.ok(markoFollowers.getByRole('button', { name: 'Follow Sofia Melnyk', pressed: true }))
        await closeConnections()
        await submit('Follow')
        assert.ok(canvas.getByRole('button', { name: 'Following' }))
        await click(publicHeader.getByRole('button', {
          name: `${markoFollowerCount + 1} followers`, expanded: false,
        }))
        const updatedFollowers = within(canvas.getByRole('dialog', { name: 'Connections' }))
        await click(updatedFollowers.getByRole('link', { name: 'Viktor Shchur' }))
        await submit(`${demoFollowing + 1} following`)
        const myFollowing = within(canvas.getByRole('list', { name: 'Following' }))
        await click(myFollowing.getByRole('link', { name: 'Marko Lisovyi' }))
        await submit('Following')
        assert.ok(canvas.getByRole('dialog', { name: 'Unfollow Marko Lisovyi?' }))
        await submit('Unfollow')
        assert.ok(canvas.getByRole('button', { name: 'Follow' }))
        await submit(`${markoFollowerCount} followers`)
        assert.equal(
          within(canvas.getByRole('list', { name: 'Followers' }))
            .queryByRole('link', { name: 'Viktor Shchur' }),
          null,
        )
        await closeConnections()
        await submit(/^Shelves ·/)
        await link('Jazz after midnight, 1 item')
        assert.equal(canvas.queryByRole('button', { name: 'Edit shelf' }), null)
        assert.equal(canvas.queryByRole('button', { name: 'Delete shelf' }), null)
        assert.equal(canvas.queryByRole('form', { name: 'Shelf settings' }), null)
        assert.equal(document.querySelector('.shelf-cover')?.getAttribute('src'), '/images/vinyl.svg')
        assert.equal(canvas.queryByRole('spinbutton', { name: /^Position of / }), null)
        assert.equal(canvas.queryByRole('group', { name: 'Shelf image (optional)' }), null)
        assert.equal(canvas.queryByRole('button', { name: /Delete John Coltrane/ }), null)
        assert.equal(canvas.queryByRole('link', { name: '+ Add item' }), null)
        const shelfItem = within(canvas.getByRole('link', { name: /John Coltrane — Blue Train —/ }))
        assert.ok(shelfItem.getByRole('img', { name: '3 comments' }))
        assert.ok(shelfItem.getByRole('img', { name: '5 likes' }))
        const shelfBreadcrumb = within(
          canvas.getByRole('navigation', { name: 'Breadcrumb' }),
        )
        assert.equal(
          shelfBreadcrumb.getByText('Jazz after midnight').getAttribute('aria-current'),
          'page',
        )
        await click(shelfBreadcrumb.getByRole('link', { name: 'Marko Lisovyi' }))
        assert.equal(dom.window.location.pathname, '/users/marko')
        assert.equal(
          canvas
            .getByRole('button', { name: /^Shelves ·/ })
            .getAttribute('aria-pressed'),
          'true',
        )
        await submit(/^Items ·/)
        assert.ok(canvas.getByRole('heading', { name: 'Items', level: 2 }))
        assert.equal(canvas.queryByRole('link', { name: '+ Add item' }), null)
        assert.equal(canvas.queryByRole('group', { name: /^Actions for / }), null)
        const collectorCard = canvas.getByRole('link', { name: /John Coltrane — Blue Train —/ })
        assert.ok(within(collectorCard).getByRole('img', { name: '3 comments' }))
      },
    )
    await t.test(
      'profile avatar upload and URL editing show preview and persist on save',
      async () => {
        await link('Profile')
        await link('Edit profile')
        await fill('Bio', 'Unsaved bio draft')
        await act(async () => user.keyboard('{Escape}'))
        assert.equal(dom.window.location.pathname, '/profile')
        assert.equal(canvas.queryByText('Unsaved bio draft'), null)
        await link('Edit profile')
        await submit('Image URL')
        await fill('Image URL', '/images/forest.svg')
        await fill('Display name *', 'Viktor Shchur')
        assert.equal(
          canvas
            .getByRole('img', { name: 'Viktor Shchur' })
            .querySelector('img')
            ?.getAttribute('src'),
          '/images/forest.svg',
        )
        await submit('Save changes')
        const profileToast = canvas.getByRole('status')
        assert.ok(profileToast.classList.contains('toast-success'))
        assert.ok(within(profileToast).getByText('Profile updated.'))
        await link('Edit profile')
        await submit('Upload image')
        await act(async () => {
          await user.upload(
            canvas.getByLabelText('Choose image file'),
            new dom.window.File(
              [Buffer.from(sampleImageBase64, 'base64')],
              'avatar.png',
              {
                type: 'image/png',
              },
            ),
          )
          await new Promise((resolve) => setTimeout(resolve, 30))
        })
        await submit('Save changes')
        assert.match(
          canvas
            .getByRole('img', { name: 'Viktor Shchur' })
            .querySelector('img')!
            .getAttribute('src')!,
          /^data:image\/png;base64,/,
        )
        await submit('Log out')
        assert.equal(dom.window.location.pathname, '/login')
      },
    )
    await t.test(
      'registration supports keyboard navigation, validation, and account creation',
      async (registrationTest) => {
        const registration = registrationTest.mock.method(service, 'register')
        const submitRegistration = async () => {
          await act(async () => {
            await user.click(canvas.getByRole('button', { name: 'Create account' }))
            await registration.mock.calls.at(-1)?.result?.catch(() => {})
          })
        }
        const loginMode = canvas.getByRole('button', { name: 'Log in', pressed: true })
        const registerMode = canvas.getByRole('button', { name: 'Register' })
        assert.equal(document.activeElement, document.getElementById('main'))
        await act(async () => user.tab())
        assert.equal(document.activeElement, loginMode)
        await act(async () => user.tab())
        assert.equal(document.activeElement, registerMode)
        await act(async () => user.keyboard('{Enter}'))
        assert.ok(
          canvas.getByRole('heading', {
            name: 'Start your collection',
            level: 2,
          }),
        )
        assert.equal(registerMode.getAttribute('aria-pressed'), 'true')
        const name = canvas.getByLabelText('Name')
        const email = canvas.getByLabelText('Email')
        const password = canvas.getByLabelText('Password')
        await act(async () => user.tab())
        assert.equal(document.activeElement, name)
        assert.equal(password.getAttribute('autocomplete'), 'new-password')
        const assertFieldError = (field: HTMLElement, message: string) => {
          assert.equal(field.getAttribute('aria-invalid'), 'true')
          const descriptionId = field.getAttribute('aria-describedby')!
          assert.equal(document.getElementById(descriptionId)?.textContent, message)
        }
        await submit('Create account')
        assertFieldError(name, 'Enter your name.')
        assertFieldError(email, 'Enter a valid email address.')
        assertFieldError(password, 'Use at least 8 characters.')
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
        assert.equal(document.activeElement, name)

        await fill('Name', 'New Collector')
        await fill('Email', 'a')
        await fill('Password', 'short')
        await submit('Create account')
        assert.equal(dom.window.location.pathname, '/login')
        assert.equal(name.getAttribute('aria-invalid'), 'false')
        assertFieldError(email, 'Enter a valid email address.')
        assertFieldError(password, 'Use at least 8 characters.')
        assert.equal(canvas.queryByText('At least 8 characters.'), null)
        assert.equal(canvas.queryByRole('alert'), null)

        await fill('Email', DEMO_EMAIL.toUpperCase())
        await fill('Password', 'Collector123')
        await submitRegistration()
        assert.equal(dom.window.location.pathname, '/login')
        assertFieldError(email, 'This email is already registered.')
        assert.equal(password.getAttribute('aria-invalid'), 'false')
        assert.equal(canvas.queryByRole('alert'), null)

        await fill('Email', 'collector@example.test')
        assert.equal(email.getAttribute('aria-invalid'), 'false')
        await submitRegistration()
        assert.equal(dom.window.location.pathname, '/profile')
        assert.ok(canvas.getByRole('heading', { name: 'New Collector' }))
        assert.ok(canvas.getByRole('button', { name: 'Shelves · 0', pressed: true }))
        const collection = within(canvas.getByRole('region', { name: 'Profile collection' }))
        assert.ok(collection.getByRole('heading', { name: 'Your collection starts here' }))
        assert.ok(collection.getByText('Create a shelf to make room for your first find.'))
        assert.ok(collection.getByRole('button', { name: '+ Create shelf' }))
        await submit('Saved · 0')
        assert.ok(canvas.getByText('Save your first find'))
        assert.ok(canvas.getByRole('link', { name: 'Go to Search' }))
        await submit('0 followers')
        assert.ok(canvas.getByText('No followers yet'))
        await closeConnections()
        await submit('0 following')
        assert.ok(canvas.getByText('Not following anyone yet'))
        assert.ok(canvas.getByRole('link', { name: 'Find collectors' }))
      },
    )
    await t.test('One Search sort orders all filtered groups before revealing batches without refetching', async (batchTest) => {
      const fixture = new InMemoryMockApi()
      await fixture.login(DEMO_EMAIL, DEMO_PASSWORD)
      const shelves = await Promise.all(Array.from({ length: 14 }, (_, index) =>
        fixture.createShelf({ title: `Batch fixture shelf ${index + 1}`, description: '' }),
      ))
      for (let index = 0; index < 25; index++) {
        await fixture.createItem({
          shelfId: shelves[0].id,
          name: `Batch fixture item ${index + 1}`,
          category: index < 8 ? 'Books & Comics' : 'Memorabilia',
          tags: index < 5 ? ['subset'] : ['batch'],
          imageUrl: '/images/books.svg',
        })
      }
      await act(async () => {
        for (let index = 0; index < 17; index++) {
          await fixture.register(`Batch fixture collector ${index + 1}`, `batch-${index + 1}@example.test`, DEMO_PASSWORD)
        }
      })
      const search = InMemoryMockApi.prototype.search
      const requests = batchTest.mock.method(InMemoryMockApi.prototype, 'search', (query: SearchQuery) =>
        search.call(fixture, query),
      )

      await closeConnections()
      await link('Search')
      await fill('Search', 'Batch fixture')
      await submit('Search')
      const searchUrl = dom.window.location.href
      const requestsBeforeReveal = requests.mock.callCount()
      const groups = [
        { title: 'Items', total: 25, batches: [16, 24, 25] },
        { title: 'Shelves', total: 14, batches: [14] },
        { title: 'Collectors', total: 17, batches: [16, 17] },
      ]
      const group = (title: string, total: number) => {
        const toggle = canvas.getByRole('button', { name: `${title} (${total})` })
        const content = document.getElementById(toggle.getAttribute('aria-controls')!)!
        return { toggle, content, results: within(content) }
      }
      const moreButton = { name: /^Show more/ }
      const firstResult = (title: string, total: number) => group(title, total).results.getAllByRole('link')[0]
      const sort = canvas.getByRole('combobox', { name: 'Sort search results' }) as HTMLSelectElement
      assert.deepEqual(canvas.getAllByRole('combobox', { name: /^Sort/ }), [sort])
      assert.equal(sort.form, canvas.getByRole('button', { name: 'Search' }).closest('form'))
      assert.deepEqual([...sort.options].map(({ value }) => value), ['newest', 'oldest', 'name-asc', 'name-desc'])
      assert.equal(sort.value, 'newest')
      assert.match(firstResult('Shelves', 14).textContent ?? '', /shelf 14/)
      assert.match(firstResult('Collectors', 17).getAttribute('aria-label') ?? '', /collector 1, 0 followers/)
      await select('Sort search results', 'oldest')
      assert.equal(firstResult('Shelves', 14).getAttribute('href'), `/shelves/${shelves[0].id}`)
      assert.match(firstResult('Collectors', 17).getAttribute('aria-label') ?? '', /collector 1, 0 followers/)
      await select('Sort search results', 'name-desc')
      assert.equal(firstResult('Shelves', 14).getAttribute('href'), `/shelves/${shelves[13].id}`)
      assert.match(firstResult('Collectors', 17).getAttribute('aria-label') ?? '', /collector 17, 0 followers/)
      assert.match(firstResult('Items', 25).getAttribute('aria-label') ?? '', /item 25 —/)

      for (const { title, total, batches } of groups) {
        const { toggle, content, results } = group(title, total)
        assert.equal(results.getAllByRole('link').length, 8)
        let visible = 8
        for (const nextCount of batches) {
          await click(results.getByRole('button', moreButton))
          const cards = results.getAllByRole('link')
          assert.equal(cards.length, nextCount)
          assert.equal(document.activeElement, cards[visible])
          if (title === 'Items') assert.match(cards[visible].getAttribute('aria-label') ?? '', new RegExp(`item ${25 - visible} —`))
          visible = nextCount
          if (visible === 16) {
            await click(toggle)
            assert.equal(content.hidden, true)
            await click(toggle)
            assert.equal(results.getAllByRole('link').length, 16)
          }
        }
        assert.equal(results.queryByRole('button', moreButton), null)
      }
      assert.equal(requests.mock.callCount(), requestsBeforeReveal)
      assert.equal(dom.window.location.href, searchUrl)

      await selectCategory('Category', 'Books & Comics')
      await submit('Search')
      const eightItems = group('Items', 8).results
      assert.equal(eightItems.getAllByRole('link').length, 8)
      assert.match(firstResult('Items', 8).getAttribute('aria-label') ?? '', /item 8 —/)
      assert.equal(eightItems.queryByRole('button', moreButton), null)

      await fill('Tag', 'subset')
      await submit('Search')
      const fiveItems = group('Items', 5).results
      assert.equal(fiveItems.getAllByRole('link').length, 5)
      assert.match(firstResult('Items', 5).getAttribute('aria-label') ?? '', /item 5 —/)
      assert.equal(fiveItems.queryByRole('button', moreButton), null)

      await selectCategory('Category', 'All categories')
      await fill('Tag', 'batch')
      await submit('Search')
      const taggedItems = group('Items', 20).results
      assert.equal(taggedItems.getAllByRole('link').length, 8)
      assert.match(firstResult('Items', 20).getAttribute('aria-label') ?? '', /item 25 —/)
      await click(taggedItems.getByRole('button', moreButton))
      assert.match(taggedItems.getAllByRole('link')[8].getAttribute('aria-label') ?? '', /item 17 —/)
      await select('Sort search results', 'name-asc')
      assert.equal(taggedItems.getAllByRole('link').length, 16)
      assert.match(firstResult('Items', 20).getAttribute('aria-label') ?? '', /item 6 —/)

      await selectCategory('Category', 'Memorabilia')
      await submit('Search')
      await fill('Search', 'Unsubmitted search')
      const reset = canvas.getByRole('button', { name: 'Reset search' })
      assert.equal(reset.closest('form'), sort.form)
      await click(reset)
      assert.equal(dom.window.location.pathname, '/explore')
      assert.equal(dom.window.location.search, '')
      assert.equal((canvas.getByLabelText('Search') as HTMLInputElement).value, '')
      assert.equal((canvas.getByLabelText('Category') as HTMLInputElement).value, 'All categories')
      assert.equal((canvas.getByLabelText('Tag') as HTMLInputElement).value, '')
      assert.equal(sort.value, 'newest')
      assert.deepEqual(requests.mock.calls.at(-1)?.arguments[0], { keyword: '', category: '', tag: '' })
    })
    await t.test('an owner can edit or delete a shelf from its header', async () => {
      const shelf = await service.createShelf({ title: 'Shelf to delete', description: '' })
      const item = await service.createItem({
        shelfId: shelf.id,
        name: 'Book on the deleted shelf',
        category: 'Books & Comics',
        tags: [],
        imageUrl: '/images/books.svg',
      })
      await link('Profile')
      await link('Shelf to delete, 1 item')
      const actions = within(canvas.getByRole('group', { name: 'Shelf actions' }))
      const editShelf = actions.getByRole('button', { name: 'Edit shelf' })
      const deleteShelf = actions.getByRole('button', { name: 'Delete shelf' })
      for (const control of [editShelf, deleteShelf]) {
        assert.ok(control.querySelector('svg'))
        assert.equal(control.textContent, '')
      }
      await click(editShelf)
      const settings = within(canvas.getByRole('form', { name: 'Shelf settings' }))
      assert.equal(settings.queryByRole('button', { name: 'Delete shelf' }), null)
      await click(settings.getByRole('button', { name: 'Cancel' }))
      assert.equal(canvas.queryByRole('form', { name: 'Shelf settings' }), null)
      await click(deleteShelf)
      const dialog = within(canvas.getByRole('dialog', { name: 'Delete shelf?' }))
      assert.ok(dialog.getByText(/all items on it will be permanently deleted/))
      assert.ok(dialog.getByText(/currently contains 1 item/))
      const cancel = dialog.getByRole('button', { name: 'Cancel' })
      assert.equal(document.activeElement, cancel)
      await click(cancel)
      assert.equal(document.activeElement, deleteShelf)
      assert.ok(await service.getShelf(shelf.id))

      await click(deleteShelf)
      await click(within(canvas.getByRole('dialog', { name: 'Delete shelf?' }))
        .getByRole('button', { name: 'Delete shelf' }))
      assert.equal(dom.window.location.pathname, '/profile')
      assert.equal(dom.window.location.search, '?tab=shelves')
      assert.ok(canvas.getByRole('button', { name: 'Shelves · 0', pressed: true }))
      assert.ok(canvas.getByText('Shelf “Shelf to delete” deleted.'))
      assert.equal(await service.getItem(item.id), undefined)
    })
    await t.test('an owner can delete a shelf only after opening its profile card', async () => {
      const shelf = await service.createShelf({ title: 'Shelf to delete from profile', description: '' })
      const item = await service.createItem({
        shelfId: shelf.id,
        name: 'Book on the profile shelf',
        category: 'Books & Comics',
        tags: [],
        imageUrl: '/images/books.svg',
      })
      await link('Search')
      await link('Profile')
      const card = canvas.getByRole('link', { name: 'Shelf to delete from profile, 1 item' })
      assert.equal(canvas.queryByRole('button', { name: /^Delete shelf/ }), null)
      await click(card)
      await submit('Delete shelf')
      await click(within(canvas.getByRole('dialog', { name: 'Delete shelf?' }))
        .getByRole('button', { name: 'Delete shelf' }))
      assert.equal(dom.window.location.pathname, '/profile')
      assert.equal(canvas.queryByRole('link', { name: 'Shelf to delete from profile, 1 item' }), null)
      assert.ok(canvas.getByRole('button', { name: 'Shelves · 0', pressed: true }))
      assert.ok(canvas.getByRole('button', { name: 'Items · 0' }))
      assert.ok(canvas.getByText('Shelf “Shelf to delete from profile” deleted.'))
      assert.equal(await service.getItem(item.id), undefined)
    })
    await t.test('reset requires confirmation, restores the demo, and signs out', async () => {
      const active = await service.getSession()
      await submit('Reset demo data')
      await click(within(canvas.getByRole('dialog', { name: 'Reset demo data?' })).getByRole('button', { name: 'Cancel' }))
      assert.deepEqual(await service.getSession(), active)
      await submit('Reset demo data')
      await click(within(canvas.getByRole('dialog', { name: 'Reset demo data?' })).getByRole('button', { name: 'Reset demo data' }))
      assert.deepEqual(await service.getSession(), { userId: null })
      assert.equal(dom.window.location.pathname, '/login')
      assert.ok(canvas.getByText('Demo data restored.'))
    })
  } finally {
    await act(async () => root.unmount())
    dom.window.close()
  }
})
