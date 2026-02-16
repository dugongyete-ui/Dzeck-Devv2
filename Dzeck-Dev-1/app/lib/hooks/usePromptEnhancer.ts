import { useState } from 'react';
import { createScopedLogger } from '~/utils/logger';

const logger = createScopedLogger('usePromptEnhancement');

export function usePromptEnhancer() {
  const [enhancingPrompt, setEnhancingPrompt] = useState(false);
  const [promptEnhanced, setPromptEnhanced] = useState(false);

  const resetEnhancer = () => {
    setEnhancingPrompt(false);
    setPromptEnhanced(false);
  };

  const enhancePrompt = async (input: string, setInput: (value: string) => void) => {
    if (!input.trim()) return;

    setEnhancingPrompt(true);
    setPromptEnhanced(false);

    const originalInput = input;

    try {
      const response = await fetch('/api/enhancer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
        }),
      });

      if (!response.ok) {
        throw new Error(`Enhancer failed: ${response.status}`);
      }

      const reader = response.body?.getReader();

      if (reader) {
        const decoder = new TextDecoder();
        let _input = '';

        setInput('');

        try {
          while (true) {
            const { value, done } = await reader.read();

            if (done) {
              break;
            }

            _input += decoder.decode(value, { stream: true });

            logger.trace('Set input', _input);

            setInput(_input);
          }
        } catch (error) {
          logger.error('Stream reading error:', error);
          setInput(originalInput);
          return;
        }

        setEnhancingPrompt(false);
        setPromptEnhanced(true);

        setTimeout(() => {
          setInput(_input);
        });
      } else {
        throw new Error('No response body');
      }
    } catch (error) {
      logger.error('Enhance prompt error:', error);
      setInput(originalInput);
      setEnhancingPrompt(false);
      setPromptEnhanced(false);
    }
  };

  return { enhancingPrompt, promptEnhanced, enhancePrompt, resetEnhancer };
}
