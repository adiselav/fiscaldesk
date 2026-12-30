// @vitest-environment node
import { expect, it } from 'vitest'
import config from '../vite.config.js'

const { server } = config
const [[pattern, proxy]] = Object.entries(server.proxy)

it('routes API requests from the fixed Vite port to Express', () => {
  expect(server).toMatchObject({ port: 5173, strictPort: true })
  expect(pattern.startsWith('^')).toBe(true)
  expect(proxy.target).toBe('http://localhost:3000')
})

it.each([
  ['/api/health', true, '/health'],
  ['/api/api/health?probe=1', true, '/api/health?probe=1'],
  ['/api/health?q=%2Fapi&x=1&x=2', true, '/health?q=%2Fapi&x=1&x=2'],
  ['/api', true, '/'],
  ['/api?probe=1', true, '/?probe=1'],
  ['/apix/health', false, '/apix/health'],
  ['/other/api/health', false, '/other/api/health'],
])('matches and rewrites %s only at a leading segment boundary', (path, matches, result) => {
  expect(new RegExp(pattern).test(path)).toBe(matches)
  expect(proxy.rewrite(path)).toBe(result)
})
