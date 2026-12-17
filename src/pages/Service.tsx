import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ArrowUpRight } from 'lucide-react';
import { SERVICES } from '@/constants/services';
import { useAuth } from '@/hooks/useAuth';
import NotFound from '@/pages/NotFound';
export default function Service() {
 const {slug}=useParams();
 const {user}=useAuth();
 const service=SERVICES.find(item=>item.slug===slug);
 if(!service)return <NotFound/>;
 const {Icon,name,short,description}=service;
 return <main><section className="bg-navy text-paper"><div className="page-width grid gap-8 py-16 md:grid-cols-[1.6fr_1fr]"><div><p className="eyebrow text-gold">AUREVIA · {name}</p><h1 className="mt-5 font-display text-5xl leading-tight">{short}</h1><p className="mt-5 max-w-xl text-base leading-7 text-paper/75">{description}</p><Link to={user?'/bank':'/register'} className="button-primary mt-8">{user?'Open your banking workspace':'Create a customer profile'}<ArrowRight size={17}/></Link></div><div className="flex items-center justify-center rounded border border-paper/15 bg-paper/5 p-14"><Icon size={100} strokeWidth={1} className="text-gold"/></div></div></section><section className="page-width py-12"><div role="note" className="rounded-lg border border-line bg-cream p-5 leading-7 text-muted">Product eligibility, rates, fees, and deposit protection require institution-approved disclosures. Customer login, applications, support, notifications, and statements use the connected backend. Financial account activation and external settlement require verified compliance and approved provider configuration.</div><div className="mt-10 grid gap-10 md:grid-cols-2"><div><h2 className="font-display text-3xl">Clarity, from the beginning.</h2><p className="mt-4 text-base leading-7 text-muted">Your workspace brings account status, posted ledger activity, and persistent service requests together so you can understand every next step.</p><ul className="mt-5 space-y-4">{['Transparent product information before enrollment','Identity verification and compliance-led approval','Account activity and service status in one place'].map(text=><li className="flex gap-3 text-sm" key={text}><Check size={18}/>{text}</li>)}</ul></div><div className="rounded-md border border-line p-7"><p className="eyebrow text-muted">EXPLORE MORE</p>{SERVICES.filter(item=>item.slug!==slug).slice(0,4).map(item=><Link to={`/services/${item.slug}`} key={item.slug} className="flex min-h-14 items-center justify-between border-b border-line text-sm font-medium">{item.name}<ArrowUpRight size={16}/></Link>)}</div></div></section></main>;
}
