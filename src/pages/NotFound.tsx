import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export default function NotFound(){return <main className="page-width py-24"><p className="eyebrow text-muted">404 · PAGE NOT FOUND</p><h1 className="mt-5 font-display text-5xl">Let’s find your way back.</h1><p className="mt-5 text-base text-muted">This page is not part of the Aurevia preview.</p><Link to="/" className="button-primary mt-8"><ArrowLeft size={17}/> Return home</Link></main>;}
