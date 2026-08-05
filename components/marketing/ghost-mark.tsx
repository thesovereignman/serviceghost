/** Monoline ghost mark — Paper Ghost Qali (from Aug handoff). */
export function GhostMark({
  size = 22,
  solid = false,
  className,
}: {
  size?: number
  solid?: boolean
  className?: string
}) {
  if (solid) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        aria-hidden
        className={className}
      >
        <path
          d="M14 4c-4.8 0-8.6 3.6-8.6 8.4v8.6c0 .9 1 1.4 1.7.9l2-1.3 2.1 1.3c.4.2.9.2 1.3 0l1.5-1 1.5 1c.4.2.9.2 1.3 0l2.1-1.3 2 1.3c.7.5 1.7 0 1.7-.9v-8.6C22.6 7.6 18.8 4 14 4z"
          fill="oklch(22% 0.045 290)"
        />
        <path
          d="M10.5 13.5h1.5M16 13.5h1.5"
          stroke="oklch(95.5% 0.018 90)"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden
      className={className}
    >
      <path
        d="M14 4c-4.8 0-8.6 3.6-8.6 8.4v8.6c0 .9 1 1.4 1.7.9l2-1.3 2.1 1.3c.4.2.9.2 1.3 0l1.5-1 1.5 1c.4.2.9.2 1.3 0l2.1-1.3 2 1.3c.7.5 1.7 0 1.7-.9v-8.6C22.6 7.6 18.8 4 14 4z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path
        d="M10.5 13.5h1.5M16 13.5h1.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
