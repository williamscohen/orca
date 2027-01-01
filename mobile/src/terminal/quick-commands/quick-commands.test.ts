import { expect, it } from 'vitest'
import { buildMobileQuickCommandLaunch, getQuickCommandDisplayPreview } from './quick-commands'

// The text is typed into a live shell, where every line break submits the line before it.
it('types an insert-only multi-line command without a line break that would run it', () => {
  const launch = buildMobileQuickCommandLaunch({
    id: 'clean',
    label: 'Clean',
    action: 'terminal-command',
    command: 'git fetch\r\ngit reset --hard origin/main\ngit clean -fd',
    appendEnter: false
  })

  expect(launch?.options.initialPrompt).toBe(
    'git fetch; git reset --hard origin/main; git clean -fd'
  )
  expect(launch?.options.enter).toBe(false)
})

it('bounds long quick command previews without splitting grapheme clusters', () => {
  const cases: Array<[name: string, prefixLength: number, cluster: string]> = [
    ['ZWJ family', 236, '👨‍👩‍👧'],
    ['flag', 237, '🇺🇸'],
    ['skin tone', 237, '👋🏽'],
    ['combining mark', 238, 'e\u0301']
  ]
  for (const [name, prefixLength, cluster] of cases) {
    const prefix = 'a'.repeat(prefixLength)
    expect(
      getQuickCommandDisplayPreview({
        id: 'long',
        label: 'Long',
        action: 'terminal-command',
        command: `${prefix}${cluster}tail`,
        appendEnter: true
      }),
      name
    ).toBe(`${prefix}…`)
  }
})
