import { useCallback, useEffect, useRef, useState } from 'react';
import { browserAPI } from '@/lib/browser-api';
import type { LiveCookiesResponse, StorageEntry } from '@/ui/types/messages';

const empty = { cookies: [], trackers: [], hostname: '', url: '', localStorage: [], sessionStorage: [] };

export function useLiveCookies(tabId?: number, url?: string) {
  const [data, setData] = useState<LiveCookiesResponse & { localStorage: StorageEntry[]; sessionStorage: StorageEntry[] }>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);
  const revision = useRef(0);
  const origin = url && /^https?:/i.test(url) ? new URL(url).origin : null;

  const refresh = useCallback(async () => {
    if (!mounted.current || tabId === undefined || !origin) return;
    const request = ++revision.current;
    try {
      const [live, storage] = await Promise.all([
        browserAPI.runtime.sendMessage({ type: 'getLiveCookies', tabId, origin }) as Promise<LiveCookiesResponse & { error?: string }>,
        browserAPI.tabs.sendMessage(tabId, { type: 'getStorage', origin }, { frameId: 0 }).catch(() => null)
      ]);
      if (!mounted.current || request !== revision.current) return;
      if (!live || live.error) throw new Error(live?.error || 'Could not read cookies');
      setData(live.url && new URL(live.url).origin === origin ? {
        ...live, localStorage: storage?.localStorage ?? [], sessionStorage: storage?.sessionStorage ?? []
      } : empty);
      setError(null);
    } catch (e) {
      if (mounted.current && request === revision.current) {
        setData(empty);
        setError(e instanceof Error ? e.message : String(e));
      }
    } finally {
      if (mounted.current && request === revision.current) setLoading(false);
    }
  }, [tabId, origin]);

  useEffect(() => {
    if (tabId === undefined || !origin) { setLoading(false); return; }
    mounted.current = true;
    let port: chrome.runtime.Port;
    let retry: ReturnType<typeof setTimeout>;
    function connect() {
      port = browserAPI.runtime.connect({ name: `ct-live:${tabId}` });
      port.onDisconnect.addListener(() => {
        void browserAPI.runtime.lastError;
        if (mounted.current) retry = setTimeout(connect, 500);
      });
      void refresh();
    }
    connect();
    const onMessage = (msg: { type?: string; tabId?: number }) => {
      if (msg.type === 'cookiesChanged' && msg.tabId === tabId) void refresh();
    };
    const onUpdated: Parameters<typeof browserAPI.tabs.onUpdated.addListener>[0] = (id, change) => {
      if (id === tabId && change.status === 'complete') void refresh();
    };
    browserAPI.runtime.onMessage.addListener(onMessage);
    browserAPI.tabs.onUpdated.addListener(onUpdated);
    return () => {
      mounted.current = false;
      ++revision.current;
      clearTimeout(retry);
      port.disconnect();
      browserAPI.runtime.onMessage.removeListener(onMessage);
      browserAPI.tabs.onUpdated.removeListener(onUpdated);
    };
  }, [refresh, tabId, origin]);

  return { ...data, loading, error, refresh };
}
