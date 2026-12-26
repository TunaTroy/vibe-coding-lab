import { useCallback, useEffect, useRef, useState } from "react";

export default function useShopResource(load) {
  const sequence = useRef(0);
  const [state, setState] = useState(null);
  const refresh = useCallback(async () => {
    if (!load) return;
    const read = ++sequence.current;
    setState(previous => ({
      load, loading: true, data: previous?.load === load ? previous.data : null, error: null,
    }));
    try {
      const data = await load();
      if (read === sequence.current) setState({ load, data, loading: false, error: null });
    } catch (error) {
      if (read === sequence.current) setState({ load, data: null, loading: false, error });
    }
  }, [load]);
  useEffect(() => {
    void refresh();
    return () => { sequence.current++; };
  }, [refresh]);
  const current = state && state.load === load ? state : { loading: Boolean(load), data: null, error: null };
  return { ...current, refresh };
}
