import { useLoaderData, useNavigate } from '@remix-run/react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { atom } from 'nanostores';
import type { Message } from 'ai';
import { toast } from 'react-toastify';
import { workbenchStore } from '~/lib/stores/workbench';
import { chatStore } from '~/lib/stores/chat';
import { getMessages, getNextId, getUrlId, openDatabase, setMessages } from './db';

export interface ChatHistoryItem {
  id: string;
  urlId?: string;
  description?: string;
  messages: Message[];
  timestamp: string;
}

const persistenceEnabled = !import.meta.env.VITE_DISABLE_PERSISTENCE;

export const db = persistenceEnabled ? await openDatabase() : undefined;

export const chatId = atom<string | undefined>(undefined);
export const description = atom<string | undefined>(undefined);

export function useChatHistory() {
  const navigate = useNavigate();
  const { id: mixedId } = useLoaderData<{ id?: string }>();

  const [initialMessages, setInitialMessages] = useState<Message[]>([]);
  const [ready, setReady] = useState<boolean>(false);
  const urlIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!db) {
      setReady(true);

      if (persistenceEnabled) {
        toast.error(`Chat persistence is unavailable`);
      }

      return;
    }

    if (mixedId) {
      getMessages(db, mixedId)
        .then((storedMessages) => {
          if (storedMessages && storedMessages.messages.length > 0) {
            setInitialMessages(storedMessages.messages);
            urlIdRef.current = storedMessages.urlId;
            description.set(storedMessages.description);
            chatId.set(storedMessages.id);

            chatStore.setKey('started', true);

            const hasArtifact = storedMessages.messages.some(
              (msg) => msg.role === 'assistant' && msg.content.includes('<boltArtifact')
            );
            if (hasArtifact) {
              workbenchStore.showWorkbench.set(true);
            }
          } else {
            navigate(`/`, { replace: true });
          }

          setReady(true);
        })
        .catch((error) => {
          toast.error(error.message);
          setReady(true);
        });
    }
  }, []);

  const storeMessageHistory = useCallback(async (messages: Message[]) => {
    if (!db || messages.length === 0) {
      return;
    }

    if (!chatId.get()) {
      const nextId = await getNextId(db);
      chatId.set(nextId);
      navigateChat(nextId);
    }

    const { firstArtifact } = workbenchStore;

    if (!urlIdRef.current && firstArtifact?.id) {
      const newUrlId = await getUrlId(db, firstArtifact.id);
      navigateChat(newUrlId);
      urlIdRef.current = newUrlId;
    }

    if (!description.get() && firstArtifact?.title) {
      description.set(firstArtifact?.title);
    }

    await setMessages(db, chatId.get() as string, messages, urlIdRef.current, description.get());
  }, []);

  return {
    ready: !mixedId || ready,
    initialMessages,
    storeMessageHistory,
  };
}

function navigateChat(nextId: string) {
  const url = new URL(window.location.href);
  url.pathname = `/chat/${nextId}`;

  window.history.replaceState({}, '', url);
}
