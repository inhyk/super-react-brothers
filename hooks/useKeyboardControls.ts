
import { useState, useEffect } from 'react';

export interface KeyControls {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
}

export const useKeyboardControls = (): KeyControls => {
  const [keys, setKeys] = useState<KeyControls>({
    left: false,
    right: false,
    up: false,
    down: false,
  });

  useEffect(() => {
    const keyMap: Record<string, keyof KeyControls> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (keyMap[event.key]) {
        event.preventDefault();
        setKeys((prevKeys) => ({ ...prevKeys, [keyMap[event.key]]: true }));
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (keyMap[event.key]) {
        event.preventDefault();
        setKeys((prevKeys) => ({ ...prevKeys, [keyMap[event.key]]: false }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return keys;
};