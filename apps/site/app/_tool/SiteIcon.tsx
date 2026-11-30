// The site icon, app/icon.svg, as decoration; lazy, so a copy hidden
// with display: none is not fetched.
export function SiteIcon({
  className
}: {
  className: string
}) {
  return (
    // biome-ignore lint/performance/noImgElement: app/icon.svg is served as-is at /icon.svg
    <img
      className={className}
      src="/icon.svg"
      alt=""
      loading="lazy"
      width={16}
      height={16}
    />
  )
}
