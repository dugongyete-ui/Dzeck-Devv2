import { useStore } from '@nanostores/react';
import type { Message } from 'ai';
import { useChat } from 'ai/react';
import { useAnimate } from 'framer-motion';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { cssTransition, toast, ToastContainer } from 'react-toastify';
import { useMessageParser, usePromptEnhancer, useShortcuts, useSnapScroll } from '~/lib/hooks';
import { useChatHistory, chatId, db as chatDb } from '~/lib/persistence';
import { getNextId } from '~/lib/persistence/db';
import { chatStore } from '~/lib/stores/chat';
import { workbenchStore } from '~/lib/stores/workbench';
import { errorFeedbackStore } from '~/lib/stores/error-feedback';
import { projectMemoryStore } from '~/lib/stores/project-memory';
import { fileModificationsToHTML } from '~/utils/diff';
import { cubicEasingFn } from '~/utils/easings';
import { createScopedLogger, renderLogger } from '~/utils/logger';
import { BaseChat } from './BaseChat';

const toastAnimation = cssTransition({
  enter: 'animated fadeInRight',
  exit: 'animated fadeOutRight',
});

const logger = createScopedLogger('Chat');

export function Chat() {
  renderLogger.trace('Chat');

  const { ready, initialMessages, storeMessageHistory } = useChatHistory();

  return (
    <>
      {ready && <ChatImpl initialMessages={initialMessages} storeMessageHistory={storeMessageHistory} />}
      <ToastContainer
        closeButton={({ closeToast }) => {
          return (
            <button className="Toastify__close-button" onClick={closeToast}>
              <div className="i-ph:x text-lg" />
            </button>
          );
        }}
        icon={({ type }) => {
          switch (type) {
            case 'success': {
              return <div className="i-ph:check-bold text-bolt-elements-icon-success text-2xl" />;
            }
            case 'error': {
              return <div className="i-ph:warning-circle-bold text-bolt-elements-icon-error text-2xl" />;
            }
          }

          return undefined;
        }}
        position="bottom-right"
        pauseOnFocusLoss
        transition={toastAnimation}
      />
    </>
  );
}

interface ChatProps {
  initialMessages: Message[];
  storeMessageHistory: (messages: Message[]) => Promise<void>;
}

export const ChatImpl = memo(({ initialMessages, storeMessageHistory }: ChatProps) => {
  useShortcuts();

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [chatStarted, setChatStarted] = useState(initialMessages.length > 0);
  const [autoFixPending, setAutoFixPending] = useState(false);
  const autoFixTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { showChat } = useStore(chatStore);
  const currentChatId = useStore(chatId);

  const [animationScope, animate] = useAnimate();

  useEffect(() => {
    if (!currentChatId && chatDb) {
      getNextId(chatDb).then(nextId => {
        chatId.set(nextId);
      });
    }
  }, [currentChatId]);

  const chatBody = useMemo(() => ({ conversationId: currentChatId }), [currentChatId]);

  const { messages, isLoading, input, handleInputChange, setInput, stop, append } = useChat({
    api: '/api/chat',
    body: chatBody,
    onError: (error) => {
      logger.error('Request failed\n\n', error);
      
      const errorMessage = error?.message || '';
      let displayMessage = 'Terjadi kesalahan saat memproses permintaan Anda';
      
      if (errorMessage.includes('timeout') || errorMessage.includes('sibuk')) {
        displayMessage = 'AI sedang sibuk, coba lagi dalam beberapa saat';
      } else if (errorMessage.includes('503') || errorMessage.includes('unavailable')) {
        displayMessage = 'Layanan AI tidak tersedia. Silakan coba lagi.';
      } else if (errorMessage.includes('Failed to connect')) {
        displayMessage = 'Gagal terhubung ke layanan AI. Periksa koneksi internet Anda.';
      }
      
      toast.error(displayMessage);
    },
    onFinish: (message) => {
      logger.debug('Finished streaming');

      if (message.content) {
        projectMemoryStore.updateFromArtifact(message.content);
      }

      setTimeout(() => {
        const recentErrors = errorFeedbackStore.getRecentErrors(10000);
        if (recentErrors.length > 0 && errorFeedbackStore.autoFixEnabled.get()) {
          setAutoFixPending(true);
          
          if (autoFixTimerRef.current) clearTimeout(autoFixTimerRef.current);
          autoFixTimerRef.current = setTimeout(() => {
            triggerAutoFix();
          }, 3000);
        }
      }, 2000);
    },
    initialMessages,
  });

  const triggerAutoFix = () => {
    const errorContext = errorFeedbackStore.formatErrorsForPrompt();
    if (!errorContext || isLoading) {
      setAutoFixPending(false);
      return;
    }

    const memoryContext = projectMemoryStore.formatForPrompt();
    let fixMessage = `${errorContext}\n\nTerdeteksi error setelah menjalankan kode. Tolong perbaiki error-error di atas.`;
    
    if (memoryContext) {
      fixMessage = `${memoryContext}\n\n${fixMessage}`;
    }

    errorFeedbackStore.clearErrors();
    setAutoFixPending(false);

    toast.info('Mendeteksi error, mencoba auto-fix...');
    
    chatStore.setKey('aborted', false);
    append({ role: 'user', content: fixMessage });
  };

  const manualFixErrors = () => {
    if (autoFixTimerRef.current) clearTimeout(autoFixTimerRef.current);
    triggerAutoFix();
  };

  const { enhancingPrompt, promptEnhanced, enhancePrompt, resetEnhancer } = usePromptEnhancer();
  const { parsedMessages, parseMessages } = useMessageParser();

  const TEXTAREA_MAX_HEIGHT = chatStarted ? 400 : 200;

  useEffect(() => {
    chatStore.setKey('started', initialMessages.length > 0);
  }, []);

  useEffect(() => {
    parseMessages(messages, isLoading);

    if (messages.length > initialMessages.length) {
      storeMessageHistory(messages).catch((error) => toast.error(error.message));
    }
  }, [messages, isLoading, parseMessages]);

  const scrollTextArea = () => {
    const textarea = textareaRef.current;

    if (textarea) {
      textarea.scrollTop = textarea.scrollHeight;
    }
  };

  const abort = () => {
    stop();
    chatStore.setKey('aborted', true);
    workbenchStore.abortAllActions();
  };

  useEffect(() => {
    const textarea = textareaRef.current;

    if (textarea) {
      textarea.style.height = 'auto';

      const scrollHeight = textarea.scrollHeight;

      textarea.style.height = `${Math.min(scrollHeight, TEXTAREA_MAX_HEIGHT)}px`;
      textarea.style.overflowY = scrollHeight > TEXTAREA_MAX_HEIGHT ? 'auto' : 'hidden';
    }
  }, [input, textareaRef]);

  const runAnimation = async () => {
    if (chatStarted) {
      return;
    }

    await Promise.all([
      animate('#examples', { opacity: 0, display: 'none' }, { duration: 0.1 }),
      animate('#intro', { opacity: 0, flex: 1 }, { duration: 0.2, ease: cubicEasingFn }),
    ]);

    chatStore.setKey('started', true);

    setChatStarted(true);
  };

  const sendMessage = async (_event: React.UIEvent, messageInput?: string) => {
    const _input = messageInput || input;

    if (_input.length === 0 || isLoading) {
      return;
    }

    await workbenchStore.saveAllFiles();

    const fileModifications = workbenchStore.getFileModifcations();

    chatStore.setKey('aborted', false);

    runAnimation();

    let enrichedInput = _input;

    const errorContext = errorFeedbackStore.formatErrorsForPrompt();
    if (errorContext) {
      enrichedInput = `${errorContext}\n\n${enrichedInput}`;
      errorFeedbackStore.clearErrors();
    }

    const memoryContext = projectMemoryStore.formatForPrompt();
    if (memoryContext) {
      enrichedInput = `${memoryContext}\n\n${enrichedInput}`;
    }

    if (fileModifications !== undefined) {
      const diff = fileModificationsToHTML(fileModifications);

      append({ role: 'user', content: `${diff}\n\n${enrichedInput}` });

      workbenchStore.resetAllFileModifications();
    } else {
      append({ role: 'user', content: enrichedInput });
    }

    setInput('');

    resetEnhancer();

    textareaRef.current?.blur();
  };

  const [messageRef, scrollRef] = useSnapScroll();

  const recentErrors = errorFeedbackStore.getRecentErrors(30000);
  const hasErrors = recentErrors.length > 0;

  return (
    <BaseChat
      ref={animationScope}
      textareaRef={textareaRef}
      input={input}
      showChat={showChat}
      chatStarted={chatStarted}
      isStreaming={isLoading}
      enhancingPrompt={enhancingPrompt}
      promptEnhanced={promptEnhanced}
      hasErrors={hasErrors}
      autoFixPending={autoFixPending}
      sendMessage={sendMessage}
      messageRef={messageRef}
      scrollRef={scrollRef}
      handleInputChange={handleInputChange}
      handleStop={abort}
      onFixErrors={manualFixErrors}
      messages={messages.map((message, i) => {
        if (message.role === 'user') {
          return message;
        }

        return {
          ...message,
          content: parsedMessages[i] || '',
        };
      })}
      enhancePrompt={() => {
        enhancePrompt(input, (input) => {
          setInput(input);
          scrollTextArea();
        });
      }}
    />
  );
});
