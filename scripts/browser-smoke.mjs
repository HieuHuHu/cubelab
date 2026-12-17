import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { parseSolveCsv } from '../src/data/solveCsv.ts'
import { defaultSettings, workspaceKey } from '../src/data/workspace.ts'

let server
let browser
let origin

before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: true } })
  origin = `http://127.0.0.1:${server.httpServer.address().port}/#`
  browser = await chromium.launch({ channel: process.env.CUBELAB_BROWSER_CHANNEL || undefined })
})

after(async () => {
  try {
    await browser?.close()
  } finally {
    await server?.close()
  }
})

function browserTest(description, run) {
  test(description, { timeout: 90_000 }, async () => {
    const context = await browser.newContext({ timezoneId: 'UTC', viewport: { width: 1280, height: 900 } })
    const failures = new Set()
    context.on('page', page => {
      page.setDefaultTimeout(15_000)
      page.on('pageerror', error => failures.add(error.message))
    })
    try {
      await run(context)
      assert.deepEqual([...failures], [])
    } finally {
      await context.close()
    }
  })
}

const button = (page, name) => page.getByRole('button', { name, exact: true })
const session = (id, name, solves = []) => ({ id, name, puzzle: '333', solves })
const fixture = (sessions, settings = {}) => ({
  version: 2, timer: { sessions, activeId: sessions[0].id, lastSessionByPuzzle: { '333': sessions[0].id } },
  favorites: [], learning: {}, settings: { ...defaultSettings, ...settings },
})

async function open(context, route, workspace) {
  const page = await context.newPage()
  if (workspace) {
    await page.addInitScript(([key, value]) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value))
    }, [workspaceKey, workspace])
  }
  await page.goto(origin + route)
  await page.getByRole('main').getByRole('heading', { level: 1 }).waitFor()
  return page
}

async function historyCount(page, id, count) {
  await page.waitForFunction(([key, sessionId, length]) =>
    JSON.parse(localStorage.getItem(key))?.timer.sessions.find(item => item.id === sessionId)?.solves.length === length,
  [workspaceKey, id, count])
}

const saved = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), workspaceKey)

async function confirm(page, name, accept) {
  const next = page.waitForEvent('dialog')
  const click = button(page, name).click()
  const dialog = await next
  assert.equal(dialog.type(), 'confirm')
  await (accept ? dialog.accept() : dialog.dismiss())
  await click
}

async function capture(page, name) {
  const next = page.waitForEvent('download')
  await button(page, name).click()
  const download = await next
  return { name: download.suggestedFilename(), contents: await readFile(await download.path(), 'utf8') }
}

browserTest('keyboard timing, inspection and confirmed session operations', async context => {
  const page = await open(context, '/timer', fixture([session(1, 'Timed practice'), session(2, 'Keep this')], { inspection: true }))
  const scramble = page.locator('.solve-notation-moves')
  await scramble.waitFor()
  await page.clock.install()
  await page.keyboard.press('Space')
  await button(page, 'Cancel Inspection').waitFor()
  await page.keyboard.press('Escape')
  await button(page, 'Start inspection').waitFor()
  await page.clock.fastForward(17_100)
  await historyCount(page, 1, 0)

  await page.keyboard.press('Space')
  await button(page, 'Cancel Inspection').waitFor()
  await page.clock.fastForward(15_010)
  await page.keyboard.down('Space')
  await page.clock.fastForward(320)
  await page.keyboard.up('Space')
  await button(page, 'Stop solve').waitFor()
  await page.clock.fastForward(840)
  await page.keyboard.press('Space')
  await historyCount(page, 1, 1)
  const completed = (await saved(page)).timer.sessions[0].solves[0]
  assert.equal(completed.penalty, '+2')
  assert.ok(completed.durationMs >= 840)

  await scramble.waitFor()
  await page.keyboard.press('Space')
  await button(page, 'Cancel Inspection').waitFor()
  await page.clock.fastForward(17_100)
  await historyCount(page, 1, 2)
  const expired = (await saved(page)).timer.sessions[0].solves[0]
  assert.deepEqual([expired.durationMs, expired.penalty, expired.inspectionExpired], [0, 'dnf', true])

  await page.reload()
  await page.locator('.solve-ledger-row').nth(1).waitFor()
  assert.equal(await page.locator('.solve-ledger-row').count(), 2)
  await confirm(page, 'Reset', false)
  assert.equal((await saved(page)).timer.sessions[0].solves.length, 2)
  await confirm(page, 'Reset', true)
  await historyCount(page, 1, 0)
  await confirm(page, 'Delete Session', true)
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).timer.sessions.length === 1, workspaceKey)
  assert.deepEqual((await saved(page)).timer.sessions, [session(2, 'Keep this')])
})

browserTest('concurrent solves and stale Settings edits preserve the saved workspace', async context => {
  const primary = await open(context, '/timer', fixture([session(1, 'Two-tab practice')]))
  const other = await open(context, '/timer')
  const settings = await open(context, '/settings')
  await Promise.all([button(primary, 'Start solve').click(), button(other, 'Start solve').click()])
  await settings.evaluate(key => new Promise(resolve => {
    void navigator.locks.request(key, () => new Promise(release => {
      window.releaseTestLock = release
      resolve()
    }))
  }), workspaceKey)
  try {
    await Promise.all([button(primary, 'Stop solve').click(), button(other, 'Stop solve').click()])
    await settings.waitForFunction(async key =>
      (await navigator.locks.query()).pending.filter(lock => lock.name === key).length === 2, workspaceKey)
    await historyCount(primary, 1, 0)
  } finally {
    await settings.evaluate(() => window.releaseTestLock())
  }
  await historyCount(primary, 1, 2)
  const persisted = await saved(primary)

  await settings.locator('select[name=precision]').selectOption('3')
  await settings.getByRole('alert').getByText(/The saved workspace changed/).waitFor()
  await settings.reload()
  await settings.getByRole('alert').getByText(/The saved workspace changed/).waitFor()
  const draft = JSON.parse((await capture(settings, 'Download unsaved copy')).contents)
  assert.equal(draft.settings.precision, 3)
  assert.deepEqual(await saved(primary), persisted)
  await confirm(settings, 'Reload saved workspace', true)
  await settings.locator('select[name=precision]').waitFor()
  assert.equal(await settings.locator('select[name=precision]').inputValue(), String(persisted.settings.precision))
})

browserTest('filtered session review downloads only the selected range and reimports cleanly', async context => {
  const attempt = { recordedAt: Date.UTC(2026, 11, 17, 12), durationMs: 12345, penalty: '+2', scramble: 'R U' }
  const current = fixture([
    session(1, 'CSV practice', [attempt, { ...attempt, recordedAt: attempt.recordedAt - 86_400_000 }]),
    session(2, 'Another session', [attempt]),
  ])
  const page = await open(context, '/statistics?session=1&from=2026-12-17&to=2026-12-17&review=1', current)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.getByRole('dialog', { name: 'Session review' }).waitFor()
  const csv = await capture(page, 'Export reviewed solves')
  assert.deepEqual(parseSolveCsv(csv.contents).sessions, [session(1, 'CSV practice', [attempt])])
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360)

  await page.goto(origin + '/settings')
  await page.locator('input[type=file]').setInputFiles({ name: csv.name, mimeType: 'text/csv', buffer: Buffer.from(csv.contents) })
  await confirm(page, 'Merge Solves', true)
  await page.getByText('CSV solves merged.', { exact: true }).waitFor()
  assert.deepEqual(await saved(page), current)
})

browserTest('FTO and opt-in Clock generate scrambles and retain isolated history', async context => {
  const archived = {
    id: 2, name: 'Clock archive', puzzle: 'clock', solves: [{
      recordedAt: Date.UTC(2026, 11, 17, 12), durationMs: 12543, penalty: '+2', scramble: 'UR3+ y2',
    }],
  }
  const page = await open(context, '/timer', fixture([session(1, 'Cube practice'), archived]))
  const puzzle = page.locator('select[name=puzzle]')
  assert.equal(await puzzle.locator('option[value=clock]').count(), 0)
  await puzzle.selectOption('fto')
  await page.getByRole('heading', { name: 'FTO timer' }).waitFor()
  await page.locator('.solve-preview-tray twisty-player').waitFor()
  await button(page, 'Start solve').click()
  await button(page, 'Stop solve').click()
  await historyCount(page, 3, 1)

  await page.goto(origin + '/settings')
  await page.getByRole('checkbox', { name: /Show legacy puzzles/ }).check()
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).settings.showLegacyPuzzles, workspaceKey)
  await page.goto(origin + '/timer')
  await puzzle.selectOption('clock')
  await page.getByRole('heading', { name: 'Clock timer' }).waitFor()
  await page.locator('.solve-preview-tray twisty-player').waitFor()
  await page.getByText('14.54+', { exact: true }).waitFor()
  const workspace = await saved(page)
  assert.deepEqual(workspace.timer.sessions[1], archived)
  assert.equal(workspace.timer.sessions[2].puzzle, 'fto')
})
