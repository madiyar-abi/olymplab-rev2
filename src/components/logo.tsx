// Знак: фигурные скобки «{}» с градиентом (JetBrains Mono 800). Фавиконка — app/icon.svg.
export function LogoMark({ className = "text-[19px]" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`bg-gradient-to-br from-[#7c86ff] to-[#c084fc] bg-clip-text font-brand font-extrabold leading-none tracking-[0.02em] text-transparent ${className}`}
    >
      {"{}"}
    </span>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark className="text-[19px] transition-transform duration-300 group-hover:scale-110" />
      <span className="text-[17px] font-bold lowercase tracking-[-0.035em]">olymplab</span>
    </span>
  );
}
