import { nextSessionId, solveTime, type Penalty, type Session, type TimerData } from '../components/timer/solveSessions.ts'
import { isPuzzleId, puzzleIds, puzzles, type PuzzleId } from './puzzles.ts'

const columns = ['Puzzle', 'Session', 'Recorded at', 'Raw milliseconds', 'Penalty', 'Adjusted milliseconds', 'Scramble']
const formula = /^'*(?:\s*[=+@-]|[\t\r\n])/

function cell(value: string) {
  const escaped = formula.test(value) ? "'" + value : value
  return '"' + escaped.replaceAll('"', '""') + '"'
}

export function solveCsv({ sessions }: Pick<TimerData, 'sessions'>) {
  return [
    [...columns, 'Session ID'].join(','),
    ...sessions.flatMap(({ id, name, puzzle, solves }) => solves.map(solve =>
      [cell(puzzles[puzzle].name), cell(name), new Date(solve.recordedAt).toISOString(), solve.inspectionExpired ? '' : solve.durationMs,
        solve.penalty === 'dnf' ? 'DNF' : solve.penalty === '+2' ? cell('+2') : 'OK',
        solve.penalty === 'dnf' ? '' : solveTime(solve), cell(solve.scramble), id].join(','))),
  ].join('\r\n')
}

function readCsvRows(text: string) {
  const rows: string[][] = [[]]
  let value = ''
  let quoted = false
  let closedQuote = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        value += '"'
        index += 1
      } else if (char === '"') {
        quoted = false
        closedQuote = true
      } else value += char
    } else if (char === ',' || char === '\n' || char === '\r') {
      rows[rows.length - 1].push(value)
      value = ''
      closedQuote = false
      if (char !== ',') {
        rows.push([])
        if (char === '\r' && text[index + 1] === '\n') index += 1
      }
    } else if (char === '"' && !value && !closedQuote) {
      quoted = true
    } else if (char === '"' || closedQuote) {
      throw new Error('Invalid CSV quoting. Use a CubeLab solve export.')
    } else value += char
  }
  if (quoted) throw new Error('Unclosed CSV field. Use a complete CubeLab solve export.')
  rows[rows.length - 1].push(value)
  return rows
}

function textCell(value: string) {
  return value.startsWith("'") && formula.test(value) ? value.slice(1) : value
}

export function parseSolveCsv(text: string): TimerData {
  const [header, ...rows] = readCsvRows(text.replace(/^\uFEFF/, ''))
  const hasIds = header.length === columns.length + 1 && header.at(-1) === 'Session ID'
  if (header.length !== columns.length + Number(hasIds) || !columns.every((name, index) => header[index] === name)) {
    throw new Error('CSV columns do not match a CubeLab solve export.')
  }

  const sessions: Session[] = []
  const groups = new Map<string, Session>()
  const puzzleNames = new Map<string, PuzzleId>(puzzleIds.map(id => [puzzles[id].name, id]))
  rows.forEach((row, index) => {
    if (row.length === 1 && !row[0]) return
    const [puzzleText, sessionText, timestamp, raw, penaltyText, , scrambleText, idText] = row
    const fail = () => new Error(`Invalid solve in CSV record ${index + 2}.`)
    if (row.length !== header.length) throw fail()
    const puzzle = isPuzzleId(puzzleText) ? puzzleText : puzzleNames.get(puzzleText)
    const name = textCell(sessionText)
    const recordedAt = Date.parse(timestamp)
    const status = textCell(penaltyText)
    const inspectionExpired = raw === '' && status === 'DNF'
    const durationMs = raw.trim() ? Number(raw) : NaN
    if (!puzzle || !Number.isFinite(recordedAt) || (status !== 'OK' && status !== '+2' && status !== 'DNF') ||
      (!inspectionExpired && (!Number.isFinite(durationMs) || durationMs < 0))) throw fail()
    const penalty: Penalty = status === 'OK' ? 'ok' : status === 'DNF' ? 'dnf' : '+2'
    const suppliedId = hasIds && idText.trim() ? Number(idText) : undefined
    if (hasIds && !Number.isSafeInteger(suppliedId)) throw fail()
    const key = suppliedId === undefined ? JSON.stringify([puzzle, name]) : String(suppliedId)
    let session = groups.get(key)
    if (!session) {
      session = { id: suppliedId ?? nextSessionId(sessions), name, puzzle, solves: [] }
      groups.set(key, session)
      sessions.push(session)
    } else if (session.name !== name || session.puzzle !== puzzle) throw fail()
    session.solves.push({
      durationMs: inspectionExpired ? 0 : durationMs,
      recordedAt, penalty, scramble: textCell(scrambleText),
      ...(inspectionExpired && { inspectionExpired: true }),
    })
  })
  if (!sessions.length) throw new Error('The CSV contains no solves to import.')

  for (const session of sessions) session.solves.sort((a, b) => b.recordedAt - a.recordedAt)
  const { id: activeId, puzzle } = sessions[0]
  return { activeId, lastSessionByPuzzle: { [puzzle]: activeId }, sessions }
}
