import { json, type MetaFunction, type LoaderFunctionArgs } from '@remix-run/node';
import { useLoaderData } from '@remix-run/react';
import { ClientOnly } from 'remix-utils/client-only';
import { useEffect } from 'react';
import { BaseChat } from '~/components/chat/BaseChat';
import { Chat } from '~/components/chat/Chat.client';
import { Header } from '~/components/header/Header';
import { LandingPage } from '~/components/landing/LandingPage';

export const meta: MetaFunction = () => {
  return [
    { title: 'dzeck.dev - Developer Full-Stack Berbasis AI' },
    { name: 'description', content: 'Bangun aplikasi web lengkap dengan AI. Jelaskan ide Anda dan lihat hasilnya. dzeck.dev adalah developer full-stack berbasis AI Anda.' },
    { name: 'keywords', content: 'AI coding, web development, AI developer, full-stack, code generator, web app builder' },
    { property: 'og:title', content: 'dzeck.dev - Bangun Aplikasi Web dengan AI' },
    { property: 'og:description', content: 'Jelaskan ide Anda, dan lihat bagaimana ide tersebut menjadi aplikasi nyata. Pengembangan full-stack berbasis AI.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'dzeck.dev - Bangun Aplikasi Web dengan AI' },
    { name: 'twitter:description', content: 'Developer full-stack berbasis AI. Bangun aplikasi web lengkap dengan menjelaskan apa yang Anda inginkan.' },
  ];
};

export const loader = async ({ request, context }: LoaderFunctionArgs) => {
  const ctx = context as any;
  const isAuthenticated = ctx?.isAuthenticated || false;
  const user = ctx?.user || null;
  return json({ isAuthenticated, user });
};

export default function Index() {
  const { isAuthenticated, user } = useLoaderData<typeof loader>();

  useEffect(() => {
    if (isAuthenticated) {
      document.body.classList.add('app-mode');
    } else {
      document.body.classList.remove('app-mode');
    }
    return () => {
      document.body.classList.remove('app-mode');
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  return (
    <div className="flex flex-col h-full w-full">
      <Header user={user} />
      <ClientOnly fallback={<BaseChat />}>{() => <Chat />}</ClientOnly>
    </div>
  );
}
