/**
 * Roof replacement ballpark engine — v0 (size bands + contractor rules).
 * Not satellite-measured. Ranges are demo defaults for Tampa Bay;
 * contractors will override packages in a later admin surface.
 */

export type SizeBand = 'cottage' | 'typical' | 'large' | 'estate'
export type Material = 'asphalt' | 'architectural' | 'metal'
export type Complexity = 'simple' | 'hip' | 'complex'
export type Confidence = 'high' | 'medium' | 'low'

export type EstimateInput = {
  sizeBand: SizeBand
  material: Material
  complexity: Complexity
  stories: 1 | 2 | 3
  /** Optional override when homeowner knows approximate roof squares */
  knownSquares?: number
}

export type EstimateResult = {
  low: number
  high: number
  mid: number
  squares: number
  pricePerSquare: { low: number; high: number }
  confidence: Confidence
  drivers: string[]
  disclaimer: string
}

const SIZE_SQUARES: Record<SizeBand, { low: number; mid: number; high: number }> = {
  cottage: { low: 12, mid: 16, high: 20 },
  typical: { low: 20, mid: 26, high: 32 },
  large: { low: 30, mid: 38, high: 48 },
  estate: { low: 45, mid: 58, high: 75 },
}

/** Installed $/square (100 sq ft) — Tampa demo contractor defaults */
const MATERIAL_PPS: Record<Material, { low: number; high: number; label: string }> = {
  asphalt: { low: 450, high: 575, label: '3-tab asphalt' },
  architectural: { low: 550, high: 775, label: 'Architectural shingles' },
  metal: { low: 900, high: 1400, label: 'Standing-seam metal' },
}

const COMPLEXITY_MULT: Record<Complexity, { mult: number; label: string }> = {
  simple: { mult: 1.0, label: 'Simple gable' },
  hip: { mult: 1.12, label: 'Hip roof' },
  complex: { mult: 1.28, label: 'Complex / cut-up' },
}

const STORY_MULT: Record<1 | 2 | 3, number> = {
  1: 1.0,
  2: 1.08,
  3: 1.15,
}

export const SIZE_OPTIONS: { id: SizeBand; label: string; hint: string }[] = [
  { id: 'cottage', label: 'Under 1,500 sq ft', hint: '~12–20 roofing squares' },
  { id: 'typical', label: '1,500–2,400 sq ft', hint: '~20–32 squares' },
  { id: 'large', label: '2,400–3,500 sq ft', hint: '~30–48 squares' },
  { id: 'estate', label: 'Over 3,500 sq ft', hint: '~45+ squares' },
]

export const MATERIAL_OPTIONS: { id: Material; label: string; hint: string }[] = [
  { id: 'asphalt', label: '3-tab asphalt', hint: 'Budget / rental-grade' },
  { id: 'architectural', label: 'Architectural shingles', hint: 'Most common replacement' },
  { id: 'metal', label: 'Metal', hint: 'Longer life, higher ticket' },
]

export const COMPLEXITY_OPTIONS: { id: Complexity; label: string; hint: string }[] = [
  { id: 'simple', label: 'Simple gable', hint: 'Two slopes, few penetrations' },
  { id: 'hip', label: 'Hip', hint: 'Slopes on all sides' },
  { id: 'complex', label: 'Complex', hint: 'Valleys, dormers, cut-up' },
]

export function estimateRoofReplacement(input: EstimateInput): EstimateResult {
  const band = SIZE_SQUARES[input.sizeBand]
  const material = MATERIAL_PPS[input.material]
  const complexity = COMPLEXITY_MULT[input.complexity]
  const storyMult = STORY_MULT[input.stories]

  const squares =
    input.knownSquares && input.knownSquares > 0
      ? clamp(input.knownSquares, 8, 120)
      : band.mid

  const squareSpread = input.knownSquares
    ? { low: squares * 0.95, high: squares * 1.05 }
    : { low: band.low, high: band.high }

  const ppsLow = material.low * complexity.mult * storyMult
  const ppsHigh = material.high * complexity.mult * storyMult

  const low = Math.round((squareSpread.low * ppsLow) / 100) * 100
  const high = Math.round((squareSpread.high * ppsHigh) / 100) * 100
  const mid = Math.round(((low + high) / 2) / 100) * 100

  const confidence: Confidence = input.knownSquares
    ? 'high'
    : input.complexity === 'complex'
      ? 'low'
      : 'medium'

  const drivers = [
    `${material.label} at ~$${Math.round(ppsLow)}–$${Math.round(ppsHigh)} per square installed`,
    `${complexity.label} (+${Math.round((complexity.mult - 1) * 100)}% vs simple)`,
    input.stories > 1 ? `${input.stories}-story access adder` : 'Single-story access',
    input.knownSquares
      ? `Using your ${squares} square figure`
      : `Size band ≈ ${band.low}–${band.high} squares`,
  ]

  return {
    low,
    high,
    mid,
    squares: Math.round(squares * 10) / 10,
    pricePerSquare: { low: Math.round(ppsLow), high: Math.round(ppsHigh) },
    confidence,
    drivers,
    disclaimer:
      'Ballpark only — final price needs an on-site inspection for decking, vents, flashing, and code. Not an insurance appraisal.',
  }
}

export function formatUsd(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

export function confidenceCopy(c: Confidence): { label: string; body: string } {
  switch (c) {
    case 'high':
      return {
        label: 'Higher confidence',
        body: 'You gave a square count. Range still moves with decking and tear-off.',
      }
    case 'medium':
      return {
        label: 'Solid ballpark',
        body: 'Good enough to decide if you’re shopping $12k or $30k jobs.',
      }
    case 'low':
      return {
        label: 'Wide range',
        body: 'Complex roofs swing hard — book the inspection before you budget tight.',
      }
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}
