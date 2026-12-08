export function Avatar({ name, url, size = 28 }: { name: string; url: string | null; size?: number }) {
  const style = { width: size, height: size };
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- аватар GitHub, маленький, без оптимизации
    return <img src={url} alt="" style={style} className="shrink-0 rounded-full bg-surface-hover" />;
  }
  return (
    <span
      style={style}
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-medium uppercase text-accent"
    >
      {name.slice(0, 1)}
    </span>
  );
}
