import type { ReactNode } from 'react';
interface PageHeadingProps { eyebrow?: string; title: string; description: string; action?: ReactNode }
export default function PageHeading({eyebrow='AUREVIA · YOUR BANKING',title,description,action}:PageHeadingProps){return <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow text-muted">{eyebrow}</p><h1 className="mt-3 font-display text-3xl sm:text-4xl">{title}</h1><p className="mt-3 max-w-2xl leading-7 text-muted">{description}</p></div>{action}</div>;}
