import { useCallback, useEffect, useState } from 'react';
import { getJson } from './client.js';

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

export function useJsonResource<T>(path: string, errorMessage: string) {
  const [state, setState] = useState<ResourceState<T>>({ status: 'loading' });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getJson<T>(path)
      .then((data) => {
        if (active) setState({ status: 'success', data });
      })
      .catch(() => {
        if (active) setState({ status: 'error', message: errorMessage });
      });
    return () => {
      active = false;
    };
  }, [path, errorMessage, reloadToken]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);
  return { state, reload };
}
