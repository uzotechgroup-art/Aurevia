import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
export default function GlobalLayout({children}:{children:ReactNode}){const {pathname}=useLocation();const privateArea=pathname.startsWith('/bank')||pathname.startsWith('/admin');return <>{!privateArea&&<Header/>}{children}{!privateArea&&<Footer/>}</>;}
