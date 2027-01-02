import { useState } from 'react';

// Copies text, and gives a short note to show beside the button.
export function useCopy() {
  const [note, setNote] = useState('');
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setNote('Copied');
    } catch { // some browsers inside other apps do not allow copying
      setNote('Press and hold the text to copy it');
    }
  };
  return [note, copy];
}
