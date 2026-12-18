import AuthLayout from '@/components/layout/AuthLayout';
import LoginForm from '@/components/forms/LoginForm';

export default function Login() {
  return (
    <AuthLayout title="Welcome Back!" subtitle="Sign in to your Aurevia Swiss Private Bank USD workspace.">
      <LoginForm />
    </AuthLayout>
  );
}
