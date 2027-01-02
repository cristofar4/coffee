/** ÈLÚ: the two accents lean in to make the collar of a kaftan. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg className="logo" height={size} viewBox="0 0 132 62" role="img" aria-label="Èlú">
      <path className="logo__collar" d="M22 5 62 23 102 5" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 31H11a5 5 0 0 0-5 5v17a5 5 0 0 0 5 5h29M8 44.500h28M54 31v22a5 5 0 0 0 5 5h22M93 31v15a12 12 0 0 0 12 12h7a12 12 0 0 0 12-12V31" fill="none" stroke="currentColor" strokeWidth="8.500" strokeLinecap="butt" strokeLinejoin="round" />
    </svg>
  )
}
