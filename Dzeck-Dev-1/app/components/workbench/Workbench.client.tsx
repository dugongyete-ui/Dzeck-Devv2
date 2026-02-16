import { useStore } from '@nanostores/react';
import { motion, type HTMLMotionProps, type Variants } from 'framer-motion';
import { computed } from 'nanostores';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import {
  type OnChangeCallback as OnEditorChange,
  type OnScrollCallback as OnEditorScroll,
} from '~/components/editor/codemirror/CodeMirrorEditor';
import { IconButton } from '~/components/ui/IconButton';
import { workbenchStore, type WorkbenchViewType } from '~/lib/stores/workbench';
import { themeStore } from '~/lib/stores/theme';
import { classNames } from '~/utils/classNames';
import { cubicEasingFn } from '~/utils/easings';
import { renderLogger } from '~/utils/logger';
import { EditorPanel } from './EditorPanel';
import { Preview } from './Preview';
import { Terminal, type TerminalRef } from './terminal/Terminal';

interface WorkspaceProps {
  chatStarted?: boolean;
  isStreaming?: boolean;
}

const workbenchVariants = {
  closed: {
    width: 0,
    transition: {
      duration: 0.2,
      ease: cubicEasingFn,
    },
  },
  open: {
    width: 'var(--workbench-width)',
    transition: {
      duration: 0.2,
      ease: cubicEasingFn,
    },
  },
} satisfies Variants;

type TabType = 'code' | 'preview' | 'terminal';

export const Workbench = memo(({ chatStarted, isStreaming }: WorkspaceProps) => {
  renderLogger.trace('Workbench');

  const hasPreview = useStore(computed(workbenchStore.previews, (previews) => previews.length > 0));
  const showWorkbench = useStore(workbenchStore.showWorkbench);
  const selectedFile = useStore(workbenchStore.selectedFile);
  const currentDocument = useStore(workbenchStore.currentDocument);
  const unsavedFiles = useStore(workbenchStore.unsavedFiles);
  const files = useStore(workbenchStore.files);
  const theme = useStore(themeStore);

  const [activeTab, setActiveTab] = useState<TabType>('code');
  const [activeTerminal, setActiveTerminal] = useState(0);
  const [terminalCount, setTerminalCount] = useState(1);
  const terminalRefs = useRef<Array<TerminalRef | null>>([]);
  const MAX_TERMINALS = 3;

  const setSelectedView = (view: WorkbenchViewType) => {
    workbenchStore.currentView.set(view);
  };

  useEffect(() => {
    if (hasPreview) {
      setActiveTab('preview');
      setSelectedView('preview');
    }
  }, [hasPreview]);

  useEffect(() => {
    workbenchStore.setDocuments(files);
  }, [files]);

  const onEditorChange = useCallback<OnEditorChange>((update) => {
    workbenchStore.setCurrentDocumentContent(update.content);
  }, []);

  const onEditorScroll = useCallback<OnEditorScroll>((position) => {
    workbenchStore.setCurrentDocumentScrollPosition(position);
  }, []);

  const onFileSelect = useCallback((filePath: string | undefined) => {
    workbenchStore.setSelectedFile(filePath);
  }, []);

  const onFileSave = useCallback(() => {
    workbenchStore.saveCurrentDocument().catch(() => {
      toast.error('Failed to update file content');
    });
  }, []);

  const onFileReset = useCallback(() => {
    workbenchStore.resetCurrentDocument();
  }, []);

  const handleTabClick = (tab: TabType) => {
    setActiveTab(tab);
    if (tab === 'code') {
      setSelectedView('code');
      workbenchStore.toggleTerminal(false);
    } else if (tab === 'preview') {
      setSelectedView('preview');
      workbenchStore.toggleTerminal(false);
    } else if (tab === 'terminal') {
      setSelectedView('code');
      workbenchStore.toggleTerminal(true);
    }
  };

  const addTerminal = () => {
    if (terminalCount < MAX_TERMINALS) {
      setTerminalCount(terminalCount + 1);
      setActiveTerminal(terminalCount);
    }
  };

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'code', label: 'Code', icon: 'i-ph:code-bold' },
    { id: 'preview', label: 'Preview', icon: 'i-ph:browser-bold' },
    { id: 'terminal', label: 'Terminal', icon: 'i-ph:terminal-bold' },
  ];

  return (
    chatStarted && (
      <motion.div
        initial="closed"
        animate={showWorkbench ? 'open' : 'closed'}
        variants={workbenchVariants}
        className="z-workbench"
      >
        <div
          className={classNames(
            'fixed top-[var(--header-height)] sm:top-[calc(var(--header-height)+1.5rem)] bottom-0 sm:bottom-6 w-full sm:w-[var(--workbench-inner-width)] sm:mr-4 z-0 transition-[left,width] duration-200 bolt-ease-cubic-bezier',
            {
              'left-0 sm:left-[var(--workbench-left)]': showWorkbench,
              'left-[100%]': !showWorkbench,
            },
          )}
        >
          <div className="absolute inset-0 sm:px-6">
            <div className="h-full flex flex-col bg-bolt-elements-background-depth-2 border-0 sm:border border-bolt-elements-borderColor shadow-sm sm:rounded-lg overflow-hidden">
              <div className="hidden sm:flex items-center border-b border-bolt-elements-borderColor bg-bolt-elements-background-depth-1">
                <div className="flex items-center flex-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => handleTabClick(tab.id)}
                      className={classNames(
                        'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 whitespace-nowrap',
                        {
                          'border-accent-500 text-accent-500 bg-bolt-elements-background-depth-2': activeTab === tab.id,
                          'border-transparent text-bolt-elements-textSecondary hover:text-bolt-elements-textPrimary hover:bg-bolt-elements-background-depth-2/50': activeTab !== tab.id,
                        },
                      )}
                    >
                      <div className={classNames(tab.icon, 'text-base')} />
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1 px-2">
                  <IconButton
                    icon="i-ph:x-circle"
                    className="-mr-1"
                    size="xl"
                    onClick={() => {
                      workbenchStore.showWorkbench.set(false);
                    }}
                  />
                </div>
              </div>

              <div className="relative flex-1 overflow-hidden">
                <div className={classNames('absolute inset-0', { 'hidden': activeTab !== 'code' })}>
                  <EditorPanel
                    editorDocument={currentDocument}
                    isStreaming={isStreaming}
                    selectedFile={selectedFile}
                    files={files}
                    unsavedFiles={unsavedFiles}
                    onFileSelect={onFileSelect}
                    onEditorScroll={onEditorScroll}
                    onEditorChange={onEditorChange}
                    onFileSave={onFileSave}
                    onFileReset={onFileReset}
                  />
                </div>
                <div className={classNames('absolute inset-0', { 'hidden': activeTab !== 'preview' })}>
                  <Preview />
                </div>
                <div className={classNames('absolute inset-0', { 'hidden': activeTab !== 'terminal' })}>
                  <div className="h-full flex flex-col bg-bolt-elements-terminals-background">
                    <div className="flex items-center bg-bolt-elements-background-depth-2 border-b border-bolt-elements-borderColor gap-1.5 min-h-[34px] p-2">
                      {Array.from({ length: terminalCount }, (_, index) => {
                        const isActive = activeTerminal === index;
                        return (
                          <button
                            key={index}
                            className={classNames(
                              'flex items-center text-sm cursor-pointer gap-1.5 px-3 py-1.5 whitespace-nowrap rounded-full',
                              {
                                'bg-bolt-elements-terminals-buttonBackground text-bolt-elements-textPrimary': isActive,
                                'bg-bolt-elements-background-depth-2 text-bolt-elements-textSecondary hover:bg-bolt-elements-terminals-buttonBackground': !isActive,
                              },
                            )}
                            onClick={() => setActiveTerminal(index)}
                          >
                            <div className="i-ph:terminal-window-duotone text-lg" />
                            Terminal {terminalCount > 1 && index + 1}
                          </button>
                        );
                      })}
                      {terminalCount < MAX_TERMINALS && <IconButton icon="i-ph:plus" size="md" onClick={addTerminal} />}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      {Array.from({ length: terminalCount }, (_, index) => {
                        const isActive = activeTerminal === index;
                        return (
                          <Terminal
                            key={index}
                            className={classNames('h-full overflow-hidden', { hidden: !isActive })}
                            ref={(ref) => { terminalRefs.current[index] = ref; }}
                            onTerminalReady={(terminal) => workbenchStore.attachTerminal(terminal)}
                            onTerminalResize={(cols, rows) => workbenchStore.onTerminalResize(cols, rows)}
                            theme={theme}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="sm:hidden flex items-center justify-around border-t border-bolt-elements-borderColor bg-bolt-elements-background-depth-1 py-1 safe-bottom">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={classNames(
                      'flex flex-col items-center gap-0.5 px-4 py-2 text-xs font-medium transition-colors rounded-lg min-w-[64px]',
                      {
                        'text-accent-500 bg-bolt-elements-item-backgroundAccent': activeTab === tab.id,
                        'text-bolt-elements-textTertiary': activeTab !== tab.id,
                      },
                    )}
                  >
                    <div className={classNames(tab.icon, 'text-xl')} />
                    {tab.label}
                  </button>
                ))}
                <button
                  onClick={() => workbenchStore.showWorkbench.set(false)}
                  className="flex flex-col items-center gap-0.5 px-4 py-2 text-xs font-medium text-bolt-elements-textTertiary rounded-lg min-w-[64px]"
                >
                  <div className="i-ph:x-bold text-xl" />
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    )
  );
});
