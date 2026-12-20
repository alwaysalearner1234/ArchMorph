import React from 'react';
import {
  CanonicalProjectStore,
  CanonicalSnapshot,
  canonicalProjectStore,
} from './canonicalProjectStore';

export function useCanonicalProject(
  store: CanonicalProjectStore = canonicalProjectStore
): CanonicalSnapshot {
  return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
