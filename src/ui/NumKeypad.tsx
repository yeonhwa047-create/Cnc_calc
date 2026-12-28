import React from 'react';
import { Delete, CornerDownLeft, Check } from 'lucide-react';

interface NumKeypadProps {
  visible: boolean;
  onKey: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onToggleMinus: () => void;
  onNext: () => void;
  onDone: () => void;
}

export const NumKeypad: React.FC<NumKeypadProps> = ({
  visible,
  onKey,
  onBackspace,
  onClear,
  onToggleMinus,
  onNext,
  onDone,
}) => {
  if (!visible) return null;

  const stopBlur = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
  };

  return (
    <div className="cnc-keypad" onMouseDown={stopBlur}>
      <div className="cnc-keypad-grid">
        <button type="button" className="kp-btn" onClick={() => onKey('1')}>1</button>
        <button type="button" className="kp-btn" onClick={() => onKey('2')}>2</button>
        <button type="button" className="kp-btn" onClick={() => onKey('3')}>3</button>
        <button type="button" className="kp-btn kp-fn" onClick={onBackspace} aria-label="지우기">
          <Delete size={20} />
        </button>

        <button type="button" className="kp-btn" onClick={() => onKey('4')}>4</button>
        <button type="button" className="kp-btn" onClick={() => onKey('5')}>5</button>
        <button type="button" className="kp-btn" onClick={() => onKey('6')}>6</button>
        <button type="button" className="kp-btn kp-minus" onClick={onToggleMinus}>-</button>

        <button type="button" className="kp-btn" onClick={() => onKey('7')}>7</button>
        <button type="button" className="kp-btn" onClick={() => onKey('8')}>8</button>
        <button type="button" className="kp-btn" onClick={() => onKey('9')}>9</button>
        <button type="button" className="kp-btn kp-clear" onClick={onClear}>C</button>

        <button type="button" className="kp-btn kp-fn" onClick={() => onKey('.')}>.</button>
        <button type="button" className="kp-btn" onClick={() => onKey('0')}>0</button>
        <button type="button" className="kp-btn kp-next" onClick={onNext}>
          <CornerDownLeft size={16} /> 다음
        </button>
        <button type="button" className="kp-btn kp-done" onClick={onDone}>
          <Check size={18} /> 완료
        </button>
      </div>
    </div>
  );
};
