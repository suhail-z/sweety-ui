import AuthForm from '../../components/AuthForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in' };

export default function Page() {
  return <AuthForm checkSession />;
}
