import styles from './gaspar.module.css'

export function GasparOrb({ size = 40 }: { size?: number }) {
  return (
    <svg
      className={styles.orb}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="gasparGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#f7efe0" />
          <stop offset="70%" stopColor="#d9cbb3" />
          <stop offset="100%" stopColor="#9b2c2c" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <circle className={styles.orbGlow} cx="20" cy="20" r="18" fill="url(#gasparGlow)" />
      <ellipse cx="20" cy="22" rx="11" ry="13" fill="#f5f0e3" stroke="#2a2438" strokeWidth="1.4" />
      <circle cx="16" cy="20" r="1.6" fill="#2a2438" />
      <circle cx="24" cy="20" r="1.6" fill="#2a2438" />
      <path d="M16 26c2 1.6 6 1.6 8 0" fill="none" stroke="#9b2c2c" strokeWidth="1.3" />
    </svg>
  )
}
