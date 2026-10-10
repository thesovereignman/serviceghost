export function DaylightCtas({
  size = 'l',
  align,
}: {
  size?: 'l' | 'm'
  align?: 'center'
}) {
  const btn = size === 'm' ? 'btn btn-m btn-primary' : 'btn btn-l btn-primary'
  const secondary = size === 'm' ? 'btn btn-m btn-secondary' : 'btn btn-l btn-secondary'
  return (
    <div className={align === 'center' ? 'cta center' : 'cta'}>
      <div className="cta-row">
        <div className="cta-primary">
          <a className={btn} href="/book">
            Fix My Leaks
          </a>
          <span className="sub">15 minutes, no obligation</span>
        </div>
        <a className={secondary} href="/assessment">
          Get my Job Leak Score
        </a>
      </div>
    </div>
  )
}
