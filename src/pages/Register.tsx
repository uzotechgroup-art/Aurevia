import AuthLayout from '@/components/layout/AuthLayout';
import RegistrationForm from '@/components/forms/RegistrationForm';

export default function Register() {
  return (
    <AuthLayout
      title="Create an account"
      subtitle="Open your Aurevia Swiss Private Bank USD profile in just a few steps."
    >
      <RegistrationForm />
    </AuthLayout>
  );
}
