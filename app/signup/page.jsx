import AuthForm from '../../components/AuthForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Create an account' };

export default function Page() {
  return <AuthForm signup />;
}
