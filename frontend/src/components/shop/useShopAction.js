import { useRef, useState } from "react";

export async function runShopAction(lock, operation) {
  if (lock.current) return;
  lock.current = true;
  try {
    return await operation();
  } finally {
    lock.current = false;
  }
}

export default function useShopAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const run = (operation, onError) => runShopAction(lock, async () => {
    setBusy(true);
    setError(null);
    try {
      await operation();
    } catch (error) {
      setError(error);
      onError?.(error);
    } finally {
      setBusy(false);
    }
  });
  return { busy, error, setError, run };
}
