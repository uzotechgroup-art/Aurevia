import AuthLayout from '@/components/layout/AuthLayout';
import MfaForm from '@/components/forms/MfaForm';
export default function Mfa(){return <AuthLayout title="An extra layer of protection" subtitle="Set up or verify your authenticator to continue securely."><MfaForm/></AuthLayout>;}
