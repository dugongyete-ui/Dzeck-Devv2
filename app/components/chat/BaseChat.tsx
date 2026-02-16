import type { Message } from 'ai';
import React, { type RefCallback } from 'react';
import { ClientOnly } from 'remix-utils/client-only';
import { Menu } from '~/components/sidebar/Menu.client';
import { IconButton } from '~/components/ui/IconButton';
import { Workbench } from '~/components/workbench/Workbench.client';
import { classNames } from '~/utils/classNames';
import { Messages } from './Messages.client';
import { SendButton } from './SendButton.client';

import styles from './BaseChat.module.scss';

interface BaseChatProps {
  textareaRef?: React.RefObject<HTMLTextAreaElement> | undefined;
  messageRef?: RefCallback<HTMLDivElement> | undefined;
  scrollRef?: RefCallback<HTMLDivElement> | undefined;
  showChat?: boolean;
  chatStarted?: boolean;
  isStreaming?: boolean;
  messages?: Message[];
  enhancingPrompt?: boolean;
  promptEnhanced?: boolean;
  input?: string;
  hasErrors?: boolean;
  autoFixPending?: boolean;
  handleStop?: () => void;
  sendMessage?: (event: React.UIEvent, messageInput?: string) => void;
  handleInputChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  enhancePrompt?: () => void;
  onFixErrors?: () => void;
}

const EXAMPLE_PROMPTS = [
  { text: 'Buat aplikasi todo dengan React dan Tailwind', icon: 'i-ph:check-square-bold' },
  { text: 'Buat blog sederhana menggunakan Astro', icon: 'i-ph:article-bold' },
  { text: 'Buat landing page dengan animasi', icon: 'i-ph:rocket-launch-bold' },
  { text: 'Buat game space invaders', icon: 'i-ph:game-controller-bold' },
];

const TEXTAREA_MIN_HEIGHT = 76;

export const BaseChat = React.forwardRef<HTMLDivElement, BaseChatProps>(
  (
    {
      textareaRef,
      messageRef,
      scrollRef,
      showChat = true,
      chatStarted = false,
      isStreaming = false,
      enhancingPrompt = false,
      promptEnhanced = false,
      messages,
      input = '',
      hasErrors = false,
      autoFixPending = false,
      sendMessage,
      handleInputChange,
      enhancePrompt,
      handleStop,
      onFixErrors,
    },
    ref,
  ) => {
    const TEXTAREA_MAX_HEIGHT = chatStarted ? 400 : 200;

    return (
      <div
        ref={ref}
        className={classNames(
          styles.BaseChat,
          'relative flex h-full w-full overflow-hidden bg-bolt-elements-background-depth-1',
        )}
        data-chat-visible={showChat}
      >
        <ClientOnly>{() => <Menu />}</ClientOnly>
        <div ref={scrollRef} className="flex overflow-y-auto w-full h-full">
          <div className={classNames(styles.Chat, 'flex flex-col flex-grow min-w-0 h-full')}>
            {!chatStarted && (
              <div id="intro" className="mt-[12vh] sm:mt-[20vh] max-w-chat mx-auto px-4 sm:px-6">
                <div className="flex flex-col items-center mb-6 sm:mb-8">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center shadow-lg">
                      <div className="i-ph:code-bold text-white text-xl sm:text-2xl" />
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-accent-500 via-accent-400 to-accent-600 bg-clip-text text-transparent">
                      dzeck.dev
                    </h1>
                  </div>
                  <p className="text-center text-bolt-elements-textSecondary text-sm sm:text-base max-w-md">
                    Developer full-stack berbasis AI Anda. Jelaskan apa yang ingin Anda bangun dan lihat hasilnya.
                  </p>
                </div>
              </div>
            )}
            <div
              className={classNames('pt-4 sm:pt-6 px-3 sm:px-6', {
                'h-full flex flex-col': chatStarted,
              })}
            >
              <ClientOnly>
                {() => {
                  return chatStarted ? (
                    <Messages
                      ref={messageRef}
                      className="flex flex-col w-full flex-1 max-w-chat px-2 sm:px-4 pb-6 mx-auto z-1"
                      messages={messages}
                      isStreaming={isStreaming}
                    />
                  ) : null;
                }}
              </ClientOnly>
              <div
                className={classNames('relative w-full max-w-chat mx-auto z-prompt', {
                  'sticky bottom-0': chatStarted,
                })}
              >
                <div
                  className="shadow-lg border border-bolt-elements-borderColor bg-bolt-elements-prompt-background backdrop-filter backdrop-blur-[8px] rounded-xl overflow-hidden transition-all"
                >
                  <textarea
                    ref={textareaRef}
                    className="w-full pl-3 sm:pl-4 pt-3 sm:pt-4 pr-14 sm:pr-16 focus:outline-none resize-none text-sm sm:text-md text-bolt-elements-textPrimary placeholder-bolt-elements-textTertiary bg-transparent"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        if (event.shiftKey) {
                          return;
                        }

                        event.preventDefault();

                        sendMessage?.(event);
                      }
                    }}
                    value={input}
                    onChange={(event) => {
                      handleInputChange?.(event);
                    }}
                    onInput={(event) => {
                      const target = event.target as HTMLTextAreaElement;
                      if (target.value && !input) {
                        handleInputChange?.({ target: { value: target.value } } as any);
                      }
                    }}
                    style={{
                      minHeight: TEXTAREA_MIN_HEIGHT,
                      maxHeight: TEXTAREA_MAX_HEIGHT,
                    }}
                    placeholder="Apa yang ingin Anda bangun hari ini?"
                    translate="no"
                  />
                  <ClientOnly>
                    {() => (
                      <SendButton
                        show={input.length > 0 || isStreaming}
                        isStreaming={isStreaming}
                        onClick={(event) => {
                          if (isStreaming) {
                            handleStop?.();
                            return;
                          }

                          if (input.length === 0) {
                            const textarea = document.querySelector('textarea');
                            if (textarea && textarea.value.length > 0) {
                              handleInputChange?.({ target: { value: textarea.value } } as any);
                              setTimeout(() => sendMessage?.(event), 50);
                              return;
                            }
                          }

                          sendMessage?.(event);
                        }}
                      />
                    )}
                  </ClientOnly>
                  <div className="flex justify-between text-sm p-3 sm:p-4 pt-2">
                    <div className="flex gap-1 items-center">
                      <IconButton
                        title="Tingkatkan prompt"
                        disabled={input.length === 0 || enhancingPrompt}
                        className={classNames('transition-all', {
                          'opacity-100!': enhancingPrompt,
                          'text-bolt-elements-item-contentAccent! pr-1.5 enabled:hover:bg-bolt-elements-item-backgroundAccent!':
                            promptEnhanced,
                        })}
                        onClick={() => enhancePrompt?.()}
                      >
                        {enhancingPrompt ? (
                          <>
                            <div className="i-svg-spinners:90-ring-with-bg text-bolt-elements-loader-progress text-xl"></div>
                            <div className="ml-1.5 text-xs sm:text-sm">Meningkatkan...</div>
                          </>
                        ) : (
                          <>
                            <div className="i-bolt:stars text-xl"></div>
                            {promptEnhanced && <div className="ml-1.5 text-xs sm:text-sm">Ditingkatkan</div>}
                          </>
                        )}
                      </IconButton>
                      {hasErrors && !isStreaming && (
                        <button
                          onClick={() => onFixErrors?.()}
                          disabled={autoFixPending}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
                        >
                          <div className="i-ph:wrench-bold text-sm" />
                          {autoFixPending ? 'Sedang memperbaiki...' : 'Perbaiki Error'}
                        </button>
                      )}
                    </div>
                    {input.length > 3 ? (
                      <div className="text-xs text-bolt-elements-textTertiary hidden sm:block">
                        Gunakan <kbd className="kdb">Shift</kbd> + <kbd className="kdb">Return</kbd> untuk baris baru
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className="bg-bolt-elements-background-depth-1 pb-4 sm:pb-6">{/* Ghost Element */}</div>
              </div>
            </div>
            {!chatStarted && (
              <div id="examples" className="relative w-full max-w-xl mx-auto mt-4 sm:mt-6 px-4 sm:px-6 pb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {EXAMPLE_PROMPTS.map((examplePrompt, index) => {
                    return (
                      <button
                        key={index}
                        onClick={(event) => {
                          sendMessage?.(event, examplePrompt.text);
                        }}
                        className="group flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl border border-bolt-elements-borderColor bg-bolt-elements-background-depth-2 hover:bg-bolt-elements-background-depth-3 hover:border-accent-500/30 text-bolt-elements-textSecondary hover:text-bolt-elements-textPrimary transition-all text-sm"
                      >
                        <div className={classNames(examplePrompt.icon, 'text-lg text-accent-500 shrink-0')} />
                        <span className="flex-1">{examplePrompt.text}</span>
                        <div className="i-ph:arrow-right text-xs opacity-0 group-hover:opacity-100 transition-opacity text-accent-500" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <ClientOnly>{() => <Workbench chatStarted={chatStarted} isStreaming={isStreaming} />}</ClientOnly>
        </div>
      </div>
    );
  },
);
