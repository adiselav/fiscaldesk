import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

const { document, history, location, Response } = globalThis

async function withApp(check) {
  vi.resetModules()
  const vue = await import('vue')
  const { disposePinia, setActivePinia, storeToRefs } = await import('pinia')
  const createApp = vi.fn(vue.createApp)
  vi.doMock('vue', () => ({ ...vue, createApp }))
  const root = document.createElement('div')
  root.id = 'app'
  document.body.append(root)

  try {
    await import('../src/main.js')
    expect(createApp).toHaveBeenCalledOnce()
    const app = createApp.mock.results[0].value
    const { $router: router, $pinia: pinia } = app.config.globalProperties
    expect(pinia).toBeDefined()
    expect(router).toBeDefined()
    await router.isReady()
    await flushPromises()

    const { useFiltersStore } = await import('../src/stores/filters.js')
    const writer = useFiltersStore(pinia)
    const { accountId, year } = storeToRefs(useFiltersStore(pinia))
    const selection = vue.computed(() => [accountId.value, year.value])

    function expectSelection(id, selectedYear) {
      expect(selection.value).toEqual([id, selectedYear])
      const current = useFiltersStore(pinia)
      expect([current.accountId, current.year]).toEqual([id, selectedYear])
    }

    expect(router.currentRoute.value.fullPath).toBe('/')
    expect(root.querySelector('h1').textContent).toBe('FiscalDesk')
    expectSelection(null, new Date().getFullYear())
    await check({ writer, expectSelection, router, root })
  } finally {
    const app = createApp.mock.results[0]?.value
    const plugins = app?.config.globalProperties
    app?.unmount()
    plugins?.$router?.options.history.destroy()
    if (plugins?.$pinia) disposePinia(plugins.$pinia)
    setActivePinia(undefined)
    vi.doUnmock('vue')
    root.remove()
  }
}

it('shares reactive filters across routes and retry, then starts fresh on reload', async () => {
  const originalUrl = location.href
  const originalState = history.state
  const request = vi.fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockImplementation(() => Promise.resolve(Response.json({ status: 'ok' })))
  vi.stubGlobal('fetch', request)
  try {
    history.replaceState(null, '', '/')
    await withApp(async ({ writer, expectSelection, router, root }) => {
      const initial = writer.year
      const selected = initial === 2025 ? 2024 : 2025
      const status = root.querySelector('[role="status"]')
      function expectFailure() {
        expect(status.textContent).toBe('Conexiunea nu a putut fi verificată.')
        expect(request).toHaveBeenCalledTimes(1)
      }

      function populate() {
        writer.setAccountId('a1')
        expectSelection('a1', initial)
        writer.setYear(selected)
        expectSelection('a1', selected)
      }

      expectFailure()
      populate()
      writer.setAccountId(' ')
      expectSelection('a1', selected)
      writer.setYear('2021')
      expectSelection('a1', selected)
      for (const [path, heading] of [
        ['/despre', 'Despre FiscalDesk'],
        ['/necunoscut/a', 'Pagina nu a fost găsită'],
        ['/', 'FiscalDesk'],
      ]) {
        await router.push(path)
        await flushPromises()
        expect(router.currentRoute.value.fullPath).toBe(path)
        expect(root.querySelector('h1').textContent).toBe(heading)
        expectSelection('a1', selected)
        expectFailure()
      }

      writer.setAccountId(null)
      expectSelection(null, selected)
      writer.setAccountId('a2')
      expectSelection('a2', selected)
      writer.reset()
      expectSelection(null, initial)
      populate()
      await flushPromises()
      expectFailure()

      const retry = root.querySelector('button')
      expect(retry.textContent).toBe('Reîncearcă')
      retry.click()
      await flushPromises()
      expect(status.textContent).toBe('Conexiunea funcționează.')
      expectSelection('a1', selected)
      expect(request).toHaveBeenCalledTimes(2)
    })

    await withApp(({ root }) => {
      expect(root.querySelector('[role="status"]').textContent).toBe('Conexiunea funcționează.')
      expect(request.mock.calls).toEqual([['/api/health'], ['/api/health'], ['/api/health']])
    })
  } finally {
    history.replaceState(originalState, '', originalUrl)
    vi.unstubAllGlobals()
  }
})
