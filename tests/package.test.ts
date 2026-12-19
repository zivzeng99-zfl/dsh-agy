import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  dsh?: { client?: { platform?: string, inject?: string[], external?: string[] } }
  exports?: Record<string, { default?: string }>
}

describe('dsh-agy client package contract', () => {
  it('declares the Settings client module', () => {
    expect(manifest.exports?.['./client']?.default).toBe('./lib/client.js')
    // DSH 0.3 removed the client-runtime package: client plugins use Cordis's
    // own Context and wait on the individual client-service packages they use.
    // The slot declarations themselves still arrive lazily through slots.inject.
    expect(manifest.dsh?.client).toEqual({
      platform: 'web',
      inject: [
        '@deepseek-ai/dsh-client-connection',
        '@deepseek-ai/dsh-client-locale',
        '@deepseek-ai/dsh-client-ui-renderer',
      ],
    })
  })

  it('emits the client artifact after build', () => {
    expect(existsSync(new URL('../lib/client.js', import.meta.url))).toBe(true)
    expect(existsSync(new URL('../lib/client.d.ts', import.meta.url))).toBe(true)
  })

  it('retired the /agy API route table in favour of the RPC channel', () => {
    // Regression guard: the inline UI reaches the host over the Connection RPC
    // channel (`/api/agy`), so the standalone route module must not come back.
    expect(existsSync(new URL('../src/web/routes.ts', import.meta.url))).toBe(false)
    expect(existsSync(new URL('../src/web/management.ts', import.meta.url))).toBe(true)
  })
})
