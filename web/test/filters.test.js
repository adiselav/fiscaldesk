import { createPinia, disposePinia, setActivePinia } from 'pinia'
import { afterEach, expect, it, vi } from 'vitest'
import { useFiltersStore } from '../src/stores/filters.js'

const instances = []

function freshStore() {
  const pinia = createPinia()
  instances.push(pinia)
  return useFiltersStore(pinia)
}

afterEach(() => {
  vi.useRealTimers()
  instances.splice(0).forEach(disposePinia)
  setActivePinia(undefined)
})

function expectPair(store, accountId, year) {
  expect([store.accountId, store.year]).toEqual([accountId, year])
}

function beforeNewYear() {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2030, 11, 31, 23, 59))
}

it('reads the local year when each store is created', () => {
  beforeNewYear()
  expectPair(freshStore(), null, 2030)
  vi.setSystemTime(new Date(2031, 0, 1))
  expectPair(freshStore(), null, 2031)
})

it('preserves exact IDs and accepts inclusive year limits independently', () => {
  const store = freshStore()
  const initial = store.year
  store.setAccountId(' a1 ')
  expectPair(store, ' a1 ', initial)
  for (const year of [1000, 2025, 9999]) {
    store.setYear(year)
    expectPair(store, ' a1 ', year)
  }
  store.setAccountId(null)
  expectPair(store, null, 9999)
})

const invalidIds = ['', '   ', '\t\n', 1, true, undefined, {}, ['a1']]
const invalidYears = [
  999, 10000, 2024.5, '2024', NaN, Infinity, -Infinity, null, undefined, false, [2024], {},
]

it.each([
  ...invalidIds.map(value => ['setAccountId', value]),
  ...invalidYears.map(value => ['setYear', value]),
])('%s ignores %j without changing either filter', (action, value) => {
  const store = freshStore()
  store.setAccountId('a1')
  store.setYear(2020)
  expect(() => store[action](value)).not.toThrow()
  expectPair(store, 'a1', 2020)
})

it('resets both filters using the new local year on every reset', () => {
  beforeNewYear()
  const store = freshStore()
  store.setAccountId('a1')
  store.setYear(2020)
  vi.setSystemTime(new Date(2031, 0, 1))
  store.reset()
  expectPair(store, null, 2031)
  store.reset()
  expectPair(store, null, 2031)
})

it('isolates updates and resets across two populated instances', () => {
  beforeNewYear()
  const a = freshStore()
  const b = freshStore()
  a.setAccountId('a1')
  a.setYear(2020)
  b.setAccountId('b1')
  b.setYear(2021)
  expectPair(a, 'a1', 2020)
  a.setAccountId('a2')
  expectPair(b, 'b1', 2021)
  a.setYear(2022)
  expectPair(b, 'b1', 2021)
  a.reset()
  expectPair(b, 'b1', 2021)
  b.setYear(2023)
  expectPair(b, 'b1', 2023)
  expectPair(a, null, 2030)
})
