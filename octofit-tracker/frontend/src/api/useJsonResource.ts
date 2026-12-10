import { useCallback, useEffect, useState } from 'react';

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

export function useJsonResource<T>(key: string, load: () => Promise<T>, errorMessage: string) {
  const [state, setState] = useState<ResourceState<T>>({ status: 'loading' });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    load()
      .then((data) => {
        if (active) setState({ status: 'success', data });
      })
      .catch(() => {
        if (active) setState({ status: 'error', message: errorMessage });
      });
    return () => {
      active = false;
    };
  }, [key, errorMessage, reloadToken]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);
  return { state, reload };
}
