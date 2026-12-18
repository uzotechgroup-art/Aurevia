import { Link } from 'react-router-dom';

interface BrandProps {
  light?: boolean;
}

export default function Brand({ light = false }: BrandProps) {
  return (
    <Link
      to="/"
      aria-label="Aurevia Swiss Private Bank home"
      className={`inline-flex items-center gap-3 ${light ? 'text-paper' : 'text-[#111827]'}`}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#B08D3C] bg-[#0B1C14] shadow-sm">
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B08D3C]/40 font-serif text-xl font-semibold text-[#D4AF37]">
          A
        </span>
      </span>
      <span className="flex flex-col">
        <span className="font-serif text-[20px] font-semibold leading-none tracking-[0.18em]">
          AUREVIA
        </span>
        <span className="mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.26em] text-[#B08D3C]">
          SWISS PRIVATE BANK
        </span>
      </span>
    </Link>
  );
}
