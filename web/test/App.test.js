import { afterEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { routes } from '../src/router.js'
import App from '../src/App.vue'

const { Response } = globalThis
let wrapper
const request = vi.fn()

async function render(path = '/') {
  vi.stubGlobal('fetch', request)
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  wrapper = mount(App, { global: { plugins: [router] } })
  return router
}

afterEach(() => {
  wrapper.unmount()
  vi.unstubAllGlobals()
  request.mockReset()
})

function expectState(message, retry = false) {
  expect(wrapper.get('[role="status"]').text()).toBe(message)
  expect(wrapper.find('button').exists()).toBe(retry)
  if (retry) {
    expect(wrapper.get('button').text()).toBe('Reîncearcă')
    expect(wrapper.get('button').attributes('type')).toBe('button')
  }
}

it('makes one relative GET on mount and waits for the exact health response', async () => {
  const pending = Promise.withResolvers()
  request.mockReturnValueOnce(pending.promise)
  await render()
  expect(wrapper.get('main h1').text()).toBe('FiscalDesk')
  expectState('Se verifică conexiunea…')
  expect(request.mock.calls).toEqual([['/api/health']])

  pending.resolve(Response.json({ status: 'ok' }))
  await flushPromises()
  expectState('Conexiunea funcționează.')
  expect(request).toHaveBeenCalledTimes(1)
})

it.each([
  ['network error', () => Promise.reject(new Error('PRIVATE'))],
  ['201', () => Response.json({ status: 'ok' }, { status: 201 })],
  ['204', () => new Response(null, { status: 204 })],
  ['404', () => new Response('PRIVATE', { status: 404 })],
  ['500', () => Response.json({ status: 'ok' }, { status: 500 })],
  ['malformed JSON', () => new Response('PRIVATE')],
  ['null', () => Response.json(null)],
  ['array', () => Response.json([{ status: 'ok' }])],
  ['missing status', () => Response.json({ error: 'PRIVATE' })],
  ['wrong status', () => Response.json({ status: 'PRIVATE' })],
  ['extra field', () => Response.json({ status: 'ok', detail: 'PRIVATE' })],
])('offers retry without disclosing details for %s', async (_, respond) => {
  request.mockImplementationOnce(respond)
  await render()
  await flushPromises()
  expectState('Conexiunea nu a putut fi verificată.', true)
  expect(wrapper.html()).not.toContain('PRIVATE')
  expect(request).toHaveBeenCalledTimes(1)
})

it('ignores a second synchronous click and allows recovery after another failure', async () => {
  const pending = Promise.withResolvers()
  request.mockRejectedValueOnce(new Error())
    .mockReturnValueOnce(pending.promise)
    .mockResolvedValueOnce(Response.json({ status: 'ok' }))
  await render()
  await flushPromises()
  const button = wrapper.get('button').element
  button.click()
  button.click()
  expect(request).toHaveBeenCalledTimes(2)
  await flushPromises()
  expectState('Se verifică conexiunea…')

  pending.reject(new Error())
  await flushPromises()
  expectState('Conexiunea nu a putut fi verificată.', true)
  await wrapper.get('button').trigger('click')
  await flushPromises()
  expectState('Conexiunea funcționează.')
  expect(request.mock.calls).toEqual(Array(3).fill(['/api/health']))
})

function expectPage(router, path, heading) {
  expect(router.currentRoute.value.fullPath).toBe(path)
  expect(wrapper.findAll('h1').map(title => title.text())).toEqual([heading])
  const nav = wrapper.get('nav[aria-label="Navigare principală"]')
  expect(nav.findAll('a').map(link => [link.text(), link.attributes('href')]))
    .toEqual([['Acasă', '/'], ['Despre', '/despre']])
  const current = nav.findAll('[aria-current="page"]').map(link => link.attributes('href'))
  expect(current).toEqual(['/', '/despre'].includes(path) ? [path] : [])
  if (path === '/despre') {
    expect(wrapper.text()).toContain('conturile și tranzacțiile de investiții')
    expect(wrapper.text()).toContain('totalurile anuale pe monede')
    expect(wrapper.text()).toContain('pregăti datele pentru declarația D212 a ANAF')
    expect(wrapper.text()).toContain('nu depune declarații și nu stabilește obligațiile fiscale finale')
  }
  expectState('Conexiunea funcționează.')
  expect(wrapper.get('[role="status"]').isVisible()).toBe(true)
  expect(request.mock.calls).toEqual([['/api/health']])
}

it.each([
  ['/', 'FiscalDesk'],
  ['/despre', 'Despre FiscalDesk'],
])('opens %s directly and follows both navigation links', async (path, heading) => {
  request.mockResolvedValueOnce(Response.json({ status: 'ok' }))
  const router = await render(path)
  await flushPromises()
  const status = wrapper.get('[role="status"]').element
  expectPage(router, path, heading)
  const other = path === '/' ? '/despre' : '/'
  await clickLink(`nav a[href="${other}"]`)
  expectPage(router, other, other === '/' ? 'FiscalDesk' : 'Despre FiscalDesk')
  expect(wrapper.get('[role="status"]').element).toBe(status)
  await clickLink(`nav a[href="${path}"]`)
  expectPage(router, path, heading)
  expect(wrapper.get('[role="status"]').element).toBe(status)
})

it('preserves a missing path until the user follows the recovery link', async () => {
  request.mockResolvedValueOnce(Response.json({ status: 'ok' }))
  const router = await render('/necunoscut/a')
  await flushPromises()
  expectPage(router, '/necunoscut/a', 'Pagina nu a fost găsită')
  const recovery = wrapper.get('p a')
  expect(recovery.text()).toBe('Acasă')
  expect(recovery.attributes('href')).toBe('/')
  await clickLink('p a')
  expectPage(router, '/', 'FiscalDesk')
})

async function clickLink(selector) {
  await wrapper.get(selector).trigger('click')
  await flushPromises()
}

it('keeps the same connection status through navigation, failure and retry', async () => {
  const initial = Promise.withResolvers()
  const retry = Promise.withResolvers()
  request.mockReturnValueOnce(initial.promise).mockReturnValueOnce(retry.promise)
  const router = await render('/necunoscut/a')
  const status = wrapper.get('[role="status"]').element

  function check(path, message, calls, failed = false) {
    expect(router.currentRoute.value.fullPath).toBe(path)
    expect(wrapper.get('[role="status"]').element).toBe(status)
    expectState(message, failed)
    expect(request.mock.calls).toEqual(Array(calls).fill(['/api/health']))
  }

  check('/necunoscut/a', 'Se verifică conexiunea…', 1)
  await clickLink('p a')
  check('/', 'Se verifică conexiunea…', 1)
  initial.reject(new Error())
  await flushPromises()
  check('/', 'Conexiunea nu a putut fi verificată.', 1, true)
  await clickLink('nav a[href="/despre"]')
  check('/despre', 'Conexiunea nu a putut fi verificată.', 1, true)
  await wrapper.get('button').trigger('click')
  check('/despre', 'Se verifică conexiunea…', 2)
  await clickLink('nav a[href="/"]')
  check('/', 'Se verifică conexiunea…', 2)
  retry.resolve(Response.json({ status: 'ok' }))
  await flushPromises()
  check('/', 'Conexiunea funcționează.', 2)
})
