import type { Artifact } from '../types'

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const csvCell = (v: string | number) => {
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const baseName = (fileName: string) => fileName.replace(/\.[a-z0-9]+$/i, '').replace(/\s+/g, '_')

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/**
 * Prototype download: spreadsheets and findings become a real CSV (opens in Excel),
 * documents and slide decks become a Word-readable .doc built from HTML (a deck as a slide-by-slide outline). Returns the saved file name.
 */
export function downloadArtifact(artifact: Artifact, blank = false): string {
  if (artifact.kind === 'document' || artifact.kind === 'slides') {
    const parts = artifact.kind === 'document' ? artifact.sections : artifact.slides.map((s, i) => ({ ...s, title: `Slide ${i + 1}: ${s.title}` }))
    const body = parts
      .map((s) => `<h2>${escapeHtml(s.title)}</h2><ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`)
      .join('')
    const html = `<html><head><meta charset="utf-8"><title>${escapeHtml(artifact.heading)}</title></head><body style="font-family:Calibri,Arial,sans-serif"><h1>${escapeHtml(artifact.heading)}</h1>${body}</body></html>`
    const name = `${baseName(artifact.fileName)}.doc`
    save(new Blob([html], { type: 'application/msword' }), name)
    return name
  }

  const lines: string[] = []
  if (artifact.kind === 'findings') {
    for (const s of artifact.stats) lines.push([s.label, s.value].map(csvCell).join(','))
    lines.push('')
  }
  lines.push(artifact.columns.map(csvCell).join(','))
  for (const r of artifact.rows) lines.push([r.label, blank ? '' : r.value, blank ? '' : (r.note ?? '')].map(csvCell).join(','))
  const totalLabel = artifact.kind === 'spreadsheet' ? artifact.totalLabel : 'Total'
  if (!blank && totalLabel) {
    const total = artifact.rows.reduce((sum, r) => sum + r.value, 0)
    lines.push([totalLabel, total, ''].map(csvCell).join(','))
  }
  const name = `${baseName(artifact.fileName)}.csv`
  save(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), name)
  return name
}
