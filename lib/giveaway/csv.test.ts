import { describe, expect, it } from 'vitest'
import { csvCell } from './csv'

describe('entrant CSV export', () => {
  it.each(['=HYPERLINK("https://example.test")','+1+1','-1+1','@SUM(1,2)','  =1+1','\t=1+1','\rformula','\nformula','\uFEFF@SUM(1)'])('neutralizes spreadsheet expressions: %s', text => {
    expect(csvCell(text)).toBe(`"'${text.replaceAll('"','""')}"`)
  })
  it('quotes embedded CSV delimiters without altering ordinary text', () => {
    expect(csvCell('Example, "LLC"')).toBe('"Example, ""LLC"""')
    expect(csvCell(null)).toBe('""')
    expect(csvCell(false)).toBe('"false"')
  })
})
