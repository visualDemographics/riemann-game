import { useCallback, useEffect, useState } from 'react';
import { type ActNumber, type PrologueLessonId } from '../content/schema.ts';
import { type Route } from './types.ts';

const PROLOGUE_IDS: readonly PrologueLessonId[] = ['0.1', '0.2', '0.3', '0.4'];

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#/, '').replace(/\/+$/, '');
  if (!clean || clean === '/' || clean === '/atlas') {
    return { kind: 'atlas' };
  }
  if (clean === '/prologue/quiz' || clean === '/prologue/flight-check') {
    return { kind: 'prologue-quiz' };
  }
  if (clean.startsWith('/prologue/')) {
    const id = clean.slice('/prologue/'.length) as PrologueLessonId;
    if (PROLOGUE_IDS.includes(id)) {
      return { kind: 'prologue', lessonId: id };
    }
  }
  if (clean.startsWith('/act/')) {
    const num = Number(clean.slice('/act/'.length));
    if (Number.isInteger(num) && num >= 1 && num <= 9) {
      return { kind: 'act', act: num as ActNumber };
    }
  }
  return { kind: 'atlas' };
}

export function routeToHash(route: Route): string {
  switch (route.kind) {
    case 'atlas':
      return '#/atlas';
    case 'prologue-quiz':
      return '#/prologue/quiz';
    case 'prologue':
      return `#/prologue/${route.lessonId}`;
    case 'act':
      return `#/act/${route.act}`;
  }
}

export function useHashRoute(): [Route, (next: Route) => void] {
  const [route, setRoute] = useState<Route>(() =>
    typeof window !== 'undefined' ? parseHash(window.location.hash) : { kind: 'atlas' },
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    const targetHash = routeToHash(next);
    if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(next);
    }
  }, []);

  return [route, navigate];
}
