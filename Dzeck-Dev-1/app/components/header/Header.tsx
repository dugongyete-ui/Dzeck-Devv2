import { useStore } from '@nanostores/react';
import { ClientOnly } from 'remix-utils/client-only';
import { chatStore } from '~/lib/stores/chat';
import { sidebarOpen } from '~/lib/stores/sidebar';
import { classNames } from '~/utils/classNames';
import { HeaderActionButtons } from './HeaderActionButtons.client';
import { ChatDescription } from '~/lib/persistence/ChatDescription.client';

interface HeaderProps {
  user?: {
    id: number;
    username: string;
    email?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
  } | null;
}

export function Header({ user }: HeaderProps) {
  const chat = useStore(chatStore);

  return (
    <header
      className={classNames(
        'flex items-center bg-bolt-elements-background-depth-1 px-3 sm:px-5 border-b h-[var(--header-height)]',
        {
          'border-transparent': !chat.started,
          'border-bolt-elements-borderColor': chat.started,
        },
      )}
    >
      <div className="flex items-center gap-2 z-logo text-bolt-elements-textPrimary shrink-0">
        <button
          onClick={() => sidebarOpen.set(true)}
          className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-bolt-elements-background-depth-3 transition-colors"
        >
          <div className="i-ph:sidebar-simple-duotone text-xl" />
        </button>
        <a href="/" className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center">
            <div className="i-ph:code-bold text-white text-xs" />
          </div>
          <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-accent-500 to-accent-600 bg-clip-text text-transparent">
            dzeck.dev
          </span>
        </a>
      </div>
      <span className="flex-1 px-2 sm:px-4 truncate text-center text-bolt-elements-textPrimary text-sm sm:text-base">
        <ClientOnly>{() => <ChatDescription />}</ClientOnly>
      </span>
      <div className="flex items-center gap-2 shrink-0">
        {chat.started && (
          <ClientOnly>
            {() => (
              <div className="mr-1">
                <HeaderActionButtons />
              </div>
            )}
          </ClientOnly>
        )}
        {user && (
          <div className="flex items-center gap-2">
            <a href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity" title="Lihat Profil">
              {user.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt={user.username}
                  className="w-7 h-7 rounded-full border border-bolt-elements-borderColor"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-accent-500/20 flex items-center justify-center text-accent-500 text-xs font-bold">
                  {(user.firstName || user.username || '?')[0].toUpperCase()}
                </div>
              )}
              <span className="text-xs text-bolt-elements-textSecondary hidden sm:inline">
                {user.firstName || user.username}
              </span>
            </a>
            <a
              href="/api/logout"
              className="text-xs px-3 py-1.5 rounded-lg border border-bolt-elements-borderColor text-bolt-elements-textSecondary hover:text-bolt-elements-textPrimary hover:bg-bolt-elements-background-depth-3 transition-colors"
            >
              Keluar
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
