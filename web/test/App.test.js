import { afterEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import App from '../src/App.vue'

const { Response } = globalThis
let wrapper
const request = vi.fn()

function render() {
  vi.stubGlobal('fetch', request)
  wrapper = mount(App)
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
  render()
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
  render()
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
  render()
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
