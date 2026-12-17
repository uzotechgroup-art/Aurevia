import { Navigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useBanking';
import QueryState from '@/components/features/QueryState';
interface ProtectedRouteProps { children: ReactNode; admin?: boolean; checkMfa?: boolean }
export default function ProtectedRoute({children,admin=false,checkMfa=true}:ProtectedRouteProps) {
 const {user,loading,service,recovery,sessionVersion}=useAuth(); const location=useLocation(); const role=useRole();
 const assurance=useQuery({queryKey:['assurance',user?.id,sessionVersion],queryFn:()=>service.assurance(),enabled:!!user&&checkMfa,staleTime:0});
 if(loading) return <QueryState loading/>;
 if(!user) return <Navigate to="/login" state={{from:location.pathname+location.search}} replace/>;
 if(recovery) return <Navigate to="/reset-password" replace/>;
 if(checkMfa&&(assurance.isPending||role.isPending))return <QueryState loading/>;
 if(assurance.error||role.error)return <QueryState error={assurance.error||role.error}/>;
 if(admin&&!role.data)return <main className="page-width py-16"><h1 className="text-2xl font-semibold">Staff access required</h1><p className="mt-4 text-muted">Your account has no administrator role. Roles can only be assigned by an authorized operator through secure backend administration.</p></main>;
 if(checkMfa&&((assurance.data?.nextLevel==='aal2'&&assurance.data.currentLevel!=='aal2')||(admin&&assurance.data?.currentLevel!=='aal2')))return <Navigate to="/mfa" state={{from:location.pathname+location.search}} replace/>;
 return <>{children}</>;
}
