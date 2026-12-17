import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import AuthLayout from '@/components/layout/AuthLayout';
import ResetPasswordForm from '@/components/forms/ResetPasswordForm';
import QueryState from '@/components/features/QueryState';
export default function ResetPassword(){const {user,loading}=useAuth();const [params]=useSearchParams();const failed=params.has('error')||params.has('error_code');return <AuthLayout title="Set a new password" subtitle="Open this page from your recovery email, or use your authenticated session.">{failed?<><p role="alert" className="mb-5 leading-7 text-danger">This recovery link is invalid or expired. Request a new recovery email.</p><Link className="button-primary" to="/forgot-password">Request recovery email</Link></>:loading?<QueryState loading/>:user?<ResetPasswordForm/>:<><p className="mb-5 leading-7 text-muted">A valid recovery session is required. Request a new email if your link has expired.</p><Link className="button-primary" to="/forgot-password">Request recovery email</Link></>}</AuthLayout>;}
