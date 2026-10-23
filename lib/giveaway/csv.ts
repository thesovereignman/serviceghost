/** Export untrusted entrant text as spreadsheet literals, never formulas. */
export function csvCell(value: unknown) {
  const text = String(value ?? '')
  const literal = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(text) ? `'${text}` : text
  return `"${literal.replaceAll('"','""')}"`
}
