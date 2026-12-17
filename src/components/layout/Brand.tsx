import { Link } from 'react-router-dom';
interface BrandProps { light?: boolean }
export default function Brand({ light = false }: BrandProps) {
 return <Link to="/" aria-label="Aurevia home" className={`flex items-center gap-3 ${light ? 'text-paper' : 'text-navy'}`}><span className="flex h-11 w-11 items-center justify-center border border-gold font-display text-[34px] leading-none text-gold">A<span className="-ml-2 mt-2 text-xl">/</span></span><span><span className="block text-[23px] font-semibold leading-6 tracking-[.17em]">AUREVIA</span><span className="block pt-1 text-[9px] font-semibold tracking-[.29em]">NATIONAL BANK</span></span></Link>;
}
