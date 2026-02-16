import { json, type MetaFunction, type LoaderFunctionArgs, redirect } from '@remix-run/node';
import { useLoaderData } from '@remix-run/react';
import { ProfilePage } from '~/components/profile/ProfilePage';

export const meta: MetaFunction = () => {
  return [
    { title: 'Profil Saya - dzeck.dev' },
    { name: 'description', content: 'Lihat dan kelola profil Anda di dzeck.dev' },
  ];
};

export const loader = async ({ request, context }: LoaderFunctionArgs) => {
  const ctx = context as any;
  const isAuthenticated = ctx?.isAuthenticated || false;
  const user = ctx?.user || null;

  if (!isAuthenticated) {
    return redirect('/');
  }

  return json({ user });
};

export default function Profile() {
  const { user } = useLoaderData<typeof loader>();

  return <ProfilePage user={user} />;
}
