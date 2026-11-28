import { useCallback, useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { firebase } from '../../firebase';
import { DEFAULT_BASE, DEFAULT_ITEMS, type CurrencyFormat } from './currencies';

export interface FxSettings {
  base: string;
  items: CurrencyFormat[];
}

const DEFAULTS: FxSettings = { base: DEFAULT_BASE, items: DEFAULT_ITEMS };

const fxDoc = (uid: string) => doc(firebase().db, 'users', uid, 'settings', 'fx');

function clean(items: unknown): CurrencyFormat[] | null {
  if (!Array.isArray(items)) return null;
  const out: CurrencyFormat[] = [];
  for (const it of items) {
    if (
      it &&
      typeof it.code === 'string' &&
      /^[A-Z]{3}$/.test(it.code) &&
      typeof it.prefix === 'string' &&
      typeof it.suffix === 'string' &&
      Number.isInteger(it.decimals)
    ) {
      out.push({
        code: it.code,
        prefix: it.prefix.slice(0, 8),
        suffix: it.suffix.slice(0, 8),
        decimals: Math.min(4, Math.max(0, it.decimals)),
      });
    }
  }
  return out;
}

/** 사용자별 환율 템플릿 (Firestore: users/{uid}/settings/fx) */
export function useFxSettings(uid: string) {
  const [settings, setSettings] = useState<FxSettings | null>(null);

  useEffect(() => {
    let alive = true;
    getDoc(fxDoc(uid))
      .then((snap) => {
        if (!alive) return;
        const d = snap.data();
        const items = clean(d?.items);
        setSettings(
          d && items && typeof d.base === 'string' && /^[A-Z]{3}$/.test(d.base) ? { base: d.base, items } : DEFAULTS,
        );
      })
      .catch(() => alive && setSettings(DEFAULTS));
    return () => {
      alive = false;
    };
  }, [uid]);

  const save = useCallback(
    async (next: FxSettings) => {
      setSettings(next);
      await setDoc(fxDoc(uid), { base: next.base, items: next.items, updatedAt: serverTimestamp() });
    },
    [uid],
  );

  return { settings, save, defaults: DEFAULTS };
}
