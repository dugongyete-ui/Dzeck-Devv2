import { cubicBezier } from 'framer-motion';

interface SendButtonProps {
  show: boolean;
  isStreaming?: boolean;
  disabled?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

const customEasingFn = cubicBezier(0.4, 0, 0.2, 1);

export function SendButton({ show, isStreaming, disabled, onClick }: SendButtonProps) {
  return (
    <button
      className={`absolute flex justify-center items-center top-[18px] right-[16px] sm:right-[22px] p-1.5 rounded-lg w-[36px] h-[36px] sm:w-[34px] sm:h-[34px] transition-all shadow-sm ${
        show
          ? 'bg-accent-500 hover:bg-accent-600 active:bg-accent-700 color-white opacity-100'
          : 'bg-bolt-elements-background-depth-3 color-bolt-elements-textTertiary opacity-50 cursor-not-allowed'
      }`}
      disabled={!show && !isStreaming}
      onClick={(event) => {
        event.preventDefault();
        if (!show && !isStreaming) return;
        onClick?.(event);
      }}
    >
      <div className="text-lg">
        {isStreaming ? <div className="i-ph:stop-circle-bold"></div> : <div className="i-ph:arrow-right-bold"></div>}
      </div>
    </button>
  );
}
