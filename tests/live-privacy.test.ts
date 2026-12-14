import { afterEach, expect, it, vi } from 'vitest';
import chromeManifest from '../src/manifest/chrome.json';
import firefoxManifest from '../src/manifest/firefox.json';
import type { LiveCookiesResponse } from '../src/ui/types/messages';

const page = 'https://page.example.test/';
const sidebar = `chrome-extension://test/${chromeManifest.side_panel.default_path}`;
afterEach(() => vi.unstubAllGlobals());

it('counts hosts only for the open inspector and never asks for the whole cookie jar', async () => {
  vi.resetModules();
  const event = () => ({ addListener: vi.fn() });
  const onConnect = event(), onMessage = event(), onBeforeRequest = event(), onCommitted = event(), onChanged = event();
  const getAll = vi.fn(async (query: { domain?: string }) => query.domain === 'observed.test' ? [
    { name: 'allowed', value: 'sample', domain: '.observed.test', path: '/' },
    { name: 'unrelated', value: 'sample', domain: 'other.observed.test', path: '/' }
  ] : []);
  const sendMessage = vi.fn(async (_id: number, message: { type: string }, _options: object) => {
    if (message.type !== 'getResourceDomains') throw Error('unnecessary storage read');
    return { resourceDomains: ['preloaded.test'] };
  });
  const notify = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('chrome', {
    runtime: { onConnect, onMessage, sendMessage: notify, getURL: (p: string) => `chrome-extension://test/${p}` },
    tabs: { get: async () => ({ url: page }), sendMessage, onRemoved: event(), onUpdated: event() },
    webNavigation: { onBeforeNavigate: event(), onCommitted },
    cookies: { getAll, getAllCookieStores: async () => [{ id: 'selected', tabIds: [7, 8] }], onChanged },
    webRequest: { onBeforeRequest, onSendHeaders: event(), onHeadersReceived: event(), onResponseStarted: event(), onCompleted: event(), onErrorOccurred: event() }
  });
  await import('../src/background/background');
  const hit = (tabId: number, host: string) => { for (const [fn] of onBeforeRequest.addListener.mock.calls) fn({ tabId, url: `https://${host}/asset` }); };
  const inspect = (tabId: number, origin = new URL(page).origin) => new Promise<LiveCookiesResponse>(reply => onMessage.addListener.mock.calls[0][0]({ type: 'getLiveCookies', tabId, origin }, {}, reply));
  onCommitted.addListener.mock.calls[0][0]({ tabId: 7, frameId: 0 });
  hit(7, 'unobserved.test');
  expect(notify).not.toHaveBeenCalled();
  function open() {
    const onDisconnect = event();
    onConnect.addListener.mock.calls[0][0]({ name: 'ct-live:7', sender: { url: sidebar }, onDisconnect });
    return () => onDisconnect.addListener.mock.calls[0][0]();
  }
  expect(chromeManifest.side_panel.default_path).toBe(firefoxManifest.sidebar_action.default_panel);
  const close = open();
  hit(7, 'observed.test'); hit(8, 'other-tab.test');
  expect((await inspect(7, 'https://previous.test')).cookies).toEqual([]);
  expect(getAll).not.toHaveBeenCalled();
  const live = await inspect(7);
  expect(live.trackers.map(t => t.hostname).sort()).toEqual(['observed.test', 'preloaded.test']);
  expect(live.cookies.map(c => c.name)).toEqual(['allowed']);
  expect(sendMessage).toHaveBeenCalledWith(7, { type: 'getResourceDomains', origin: new URL(page).origin }, { frameId: 0 });
  expect(getAll.mock.calls.length).toBeGreaterThan(0);
  for (const [query] of getAll.mock.calls) {
    expect(query).toMatchObject({ storeId: 'selected' });
    expect('domain' in query || 'url' in query).toBe(true);
  }
  getAll.mockRejectedValueOnce(new Error('firstPartyDomain is required'));
  expect(await inspect(7)).toMatchObject({
    cookiesUnavailable: true, cookies: [], trackers: live.trackers, url: page, hostname: live.hostname
  });
  expect((await inspect(7)).cookies).toEqual(live.cookies);
  const change = (domain: string, removed = false, storeId = 'selected') =>
    onChanged.addListener.mock.calls[0][0]({ removed, cookie: { domain, storeId } });
  notify.mockClear();
  change('other-tab.test');
  change('page.example.test', false, 'other');
  expect(notify).not.toHaveBeenCalled();
  change('.example.test');
  change('observed.test', true);
  expect(notify.mock.calls).toEqual(Array(2).fill([{ type: 'cookiesChanged', tabId: 7 }]));
  close();
  notify.mockClear();
  change('page.example.test');
  hit(7, 'after-close.test');
  expect(notify).not.toHaveBeenCalled();
  open();
  expect((await inspect(7)).trackers.map(t => t.hostname)).toEqual(['preloaded.test']);
});

it('sends hostnames without reading storage and limits previews to the requested top-level origin', async () => {
  vi.resetModules();
  const origin = new URL(page).origin;
  const value = 'x'.repeat(650);
  const storage = { length: 1, key: () => 'choice', getItem: vi.fn(() => value) };
  vi.stubGlobal('window', { get top() { return this; }, localStorage: storage, sessionStorage: { length: 0 } });
  vi.stubGlobal('document', { readyState: 'loading', addEventListener: vi.fn() });
  vi.stubGlobal('location', new URL(page));
  vi.stubGlobal('performance', { now: performance.now.bind(performance), getEntriesByType: () => [{ name: 'https://preloaded.test/a?private=1' }] });
  vi.stubGlobal('MutationObserver', class {});
  const onMessage = { addListener: vi.fn() };
  vi.stubGlobal('chrome', { runtime: { onMessage, sendMessage: vi.fn().mockResolvedValue(undefined) } });
  await import('../src/content/content-script');
  const read = (type: string, selectedOrigin = origin) => {
    const reply = vi.fn();
    onMessage.addListener.mock.calls[0][0]({ type, origin: selectedOrigin }, {}, reply);
    return reply.mock.calls[0]?.[0];
  };
  expect(read('getResourceDomains')).toEqual({ resourceDomains: ['preloaded.test'] });
  expect(read('getStorage', 'https://previous.test')).toBeUndefined();
  expect(storage.getItem).not.toHaveBeenCalled();
  expect(read('getStorage').localStorage).toEqual([{ key: 'choice', value: value.slice(0, 500), size: 650 }]);
  expect(storage.getItem).toHaveBeenCalledTimes(1);
});
