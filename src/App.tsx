import { lazy,Suspense } from 'react';
import { BrowserRouter,Routes,Route,Navigate } from 'react-router-dom';
import { QueryClient,QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/hooks/useAuth';
import { backendConfigured } from '@/lib/api';
import BackendSetupRequired from '@/components/features/BackendSetupRequired';
import SecurityGate from '@/components/features/SecurityGate';
import GlobalLayout from '@/components/layout/GlobalLayout';
import ScrollToTop from '@/components/layout/ScrollToTop';
import ErrorBoundary from '@/components/features/ErrorBoundary';
import ProtectedRoute from '@/components/features/ProtectedRoute';
import BankingLayout from '@/components/layout/BankingLayout';
import AdminLayout from '@/components/layout/AdminLayout';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';
const Apply=lazy(()=>import('@/pages/Apply'));
const Service=lazy(()=>import('@/pages/Service'));
const Info=lazy(()=>import('@/pages/Info'));
const Login=lazy(()=>import('@/pages/Login'));
const Register=lazy(()=>import('@/pages/Register'));
const ForgotPassword=lazy(()=>import('@/pages/ForgotPassword'));
const ResetPassword=lazy(()=>import('@/pages/ResetPassword'));
const Mfa=lazy(()=>import('@/pages/Mfa'));
const Contact=lazy(()=>import('@/pages/Contact'));
const Dashboard=lazy(()=>import('@/pages/Dashboard'));
const Accounts=lazy(()=>import('@/pages/Accounts'));
const Transfers=lazy(()=>import('@/pages/Transfers'));
const Operations=lazy(()=>import('@/pages/Operations'));
const Beneficiaries=lazy(()=>import('@/pages/Beneficiaries'));
const Transactions=lazy(()=>import('@/pages/Transactions'));
const Notifications=lazy(()=>import('@/pages/Notifications'));
const Support=lazy(()=>import('@/pages/Support'));
const Profile=lazy(()=>import('@/pages/Profile'));
const Security=lazy(()=>import('@/pages/Security'));
const Admin=lazy(()=>import('@/pages/Admin'));
const AdminCustomer=lazy(()=>import('@/pages/AdminCustomer'));
const queryClient=new QueryClient({defaultOptions:{queries:{retry:1,staleTime:5000},mutations:{retry:0}}});
export default function App(){if(!backendConfigured)return <BackendSetupRequired/>;return <SecurityGate><QueryClientProvider client={queryClient}><AuthProvider><BrowserRouter><ScrollToTop/><GlobalLayout><ErrorBoundary><Suspense fallback={<div role="status" className="page-width py-20 text-muted">Loading Aurevia…</div>}><Routes>
 <Route path="/" element={<Home/>}/><Route path="/services/:slug" element={<Service/>}/><Route path="/about" element={<Info/>}/><Route path="/security" element={<Info/>}/><Route path="/legal/:policy" element={<Info/>}/><Route path="/contact" element={<Contact/>}/>
 <Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot-password" element={<ForgotPassword/>}/><Route path="/reset-password" element={<ResetPassword/>}/>
 <Route path="/mfa" element={<ProtectedRoute checkMfa={false}><Mfa/></ProtectedRoute>}/><Route path="/apply" element={<ProtectedRoute><Apply/></ProtectedRoute>}/>
 <Route path="/bank" element={<ProtectedRoute><BankingLayout/></ProtectedRoute>}><Route index element={<Dashboard/>}/><Route path="accounts" element={<Accounts/>}/><Route path="transfers" element={<Transfers/>}/><Route path="operations" element={<Operations/>}/><Route path="payments" element={<Operations/>}/><Route path="beneficiaries" element={<Beneficiaries/>}/><Route path="transactions" element={<Transactions/>}/><Route path="notifications" element={<Notifications/>}/><Route path="support" element={<Support/>}/><Route path="profile" element={<Profile/>}/><Route path="security" element={<Security/>}/><Route path="*" element={<NotFound/>}/></Route>
 <Route path="/admin" element={<ProtectedRoute admin><AdminLayout/></ProtectedRoute>}><Route index element={<Admin/>}/><Route path="customers/:id" element={<AdminCustomer/>}/><Route path=":section" element={<Admin/>}/></Route><Route path="/review" element={<Navigate to="/admin/approvals" replace/>}/><Route path="*" element={<NotFound/>}/>
 </Routes></Suspense></ErrorBoundary></GlobalLayout><Toaster position="bottom-right" richColors/></BrowserRouter></AuthProvider></QueryClientProvider></SecurityGate>;}
