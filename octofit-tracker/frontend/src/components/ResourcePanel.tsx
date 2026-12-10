import type { ReactNode } from 'react';
import type { ResourceState } from '../api/useJsonResource.js';

type Props<T> = {
  title: string;
  description: string;
  state: ResourceState<T>;
  loadingText: string;
  emptyText: string;
  isEmpty: (data: T) => boolean;
  children: (data: T) => ReactNode;
};

export function ResourcePanel<T>({ title, description, state, loadingText, emptyText, isEmpty, children }: Props<T>) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {state.status === 'loading' && <p role="status">{loadingText}</p>}
        {state.status === 'error' && <div role="alert" className="alert alert-danger">{state.message}</div>}
        {state.status === 'success' && (isEmpty(state.data) ? <p>{emptyText}</p> : children(state.data))}
      </div>
    </section>
  );
}
