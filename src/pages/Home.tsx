import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, HeartHandshake, Smartphone, ShieldCheck } from 'lucide-react';
import Hero from '@/components/features/Hero';
import ServiceGrid from '@/components/features/ServiceGrid';
import SecurityFeature from '@/components/features/SecurityFeature';
import Faq from '@/components/features/Faq';
export default function Home() {
 return <><Hero/><div className="border-b border-line bg-cream"><div className="page-width grid grid-cols-2 gap-6 py-6 md:grid-cols-4">{[{Icon:Globe2,title:'A broader perspective',sub:'Possibilities beyond borders'},{Icon:HeartHandshake,title:'People before numbers',sub:'A more personal approach'},{Icon:Smartphone,title:'Designed for your life',sub:'An experience that moves with you'},{Icon:ShieldCheck,title:'Trust at the foundation',sub:'Transparency at every step'}].map(({Icon,title,sub}) => <div key={title} className="flex items-center gap-3"><Icon size={23} strokeWidth={1.4} className="shrink-0 text-navy"/><div><p className="text-xs font-semibold">{title}</p><p className="mt-1 text-[11px] text-muted">{sub}</p></div></div>)}</div></div><ServiceGrid/><SecurityFeature/><Faq/><section className="page-width pb-16"><div className="flex flex-wrap items-center justify-between gap-6 rounded-md bg-cream px-8 py-10"><div><p className="eyebrow text-muted">THE NEXT CHAPTER STARTS HERE</p><h2 className="mt-3 font-display text-3xl">Your ambitions. Our inspiration.</h2></div><Link to="/register" className="button-secondary bg-paper">Create your customer profile<ArrowRight size={17}/></Link></div></section></>;
}
