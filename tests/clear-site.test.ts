import { afterEach, expect, it, vi } from 'vitest';

const origin = 'https://shop.example.test';
const host = 'shop.example.test';
const other = 'other.test';
const topLevelSite = 'https://example.test';

afterEach(() => vi.unstubAllGlobals());

it('clears the selected site without touching other sites, partitions or stores', async () => {
  const cookie = (domain: string, path = '/', site?: string, storeId = '1') => ({
    domain, path, storeId, name: 'session', secure: true, hostOnly: !domain.startsWith('.'),
    partitionKey: site ? { topLevelSite: site, hasCrossSiteAncestor: true } : undefined
  });
  const keep = [cookie(other), cookie('child.' + host), cookie(host, '/', 'https://' + other),
    cookie('widget.test'), cookie('widget.test', '/', 'https://' + other), cookie(host, '/', undefined, '0')];
  const jar = [cookie(host, '/account'), cookie('.example.test'), cookie('widget.test', '/', topLevelSite), ...keep];
  const matches = (c: typeof jar[number], url: URL) =>
    (c.domain === url.hostname || (!c.hostOnly && url.hostname.endsWith(c.domain))) && url.pathname.startsWith(c.path);
  const event = { addListener: vi.fn() };
  const onMessage = { addListener: vi.fn() };
  const removeData = vi.fn();
  const getURL = vi.fn(() => 'chrome-extension://test/');
  vi.stubGlobal('chrome', {
    tabs: { get: async () => ({ url: origin }), onRemoved: event, onUpdated: event,
      sendMessage: async (_id: number, _msg: unknown, options: unknown) => {
        if (typeof options === 'function') options({ ok: true });
        return { ok: true };
      } },
    runtime: { onMessage, getURL, sendMessage: async () => {} },
    webRequest: { onBeforeRequest: event, onSendHeaders: event, onHeadersReceived: event,
      onResponseStarted: event, onCompleted: event, onErrorOccurred: event },
    browsingData: { remove: removeData },
    cookies: {
      onChanged: event, getAllCookieStores: async () => [{ id: '0', tabIds: [8] }, { id: '1', tabIds: [7] }],
      getAll: async ({ url, domain, partitionKey, storeId = '0' }: chrome.cookies.GetAllDetails) =>
        jar.filter(c => c.storeId === storeId && (!url || matches(c, new URL(url))) &&
          (!domain || c.domain === domain || c.domain.endsWith('.' + domain)) &&
          c.partitionKey?.topLevelSite === (partitionKey?.topLevelSite === origin ? topLevelSite : partitionKey?.topLevelSite)),
      remove: async ({ url, name, storeId, partitionKey }: chrome.cookies.CookieDetails) => {
        const i = jar.findIndex(c => matches(c, new URL(url)) && c.name === name && c.storeId === storeId &&
          c.partitionKey?.topLevelSite === partitionKey?.topLevelSite &&
          c.partitionKey?.hasCrossSiteAncestor === partitionKey?.hasCrossSiteAncestor);
        return i < 0 ? null : jar.splice(i, 1)[0];
      }
    }
  });
  await import('../src/background/background');
  const send = (type: string, selected = origin) => new Promise(resolve =>
    onMessage.addListener.mock.calls[0][0]({ type, tabId: 7, origin: selected }, {}, resolve));
  const clear = () => send('clearAll');
  const storage = vi.spyOn(chrome.tabs, 'sendMessage');
  const getAll = vi.spyOn(chrome.cookies, 'getAll');
  for (const stale of ['https://other.test', `http://${host}`, `${origin}:8443`]) {
    expect(await send('clearAll', stale)).toMatchObject({ ok: false });
    expect(await send('runTest', stale)).toMatchObject({ error: expect.any(String) });
  }
  expect(getAll).not.toHaveBeenCalled();
  getAll.mockRejectedValueOnce(new Error('firstPartyDomain is required'));
  expect(await send('getReport')).toMatchObject({ report: null, error: expect.stringMatching(/cookies/i) });
  getAll.mockRejectedValueOnce(new Error('firstPartyDomain is required'));
  expect(await clear()).toEqual({ ok: false, cookiesCleared: 0, storageCleared: false });
  expect(removeData).not.toHaveBeenCalled();
  expect(storage).not.toHaveBeenCalled();
  const result = await clear();
  expect(jar).toEqual(keep);
  expect(result).toEqual({ ok: true, cookiesCleared: 3, storageCleared: true });
  expect(removeData).toHaveBeenCalledWith({ origins: [origin] }, expect.not.objectContaining({ cookies: true }));
  storage.mockClear();
  removeData.mockRejectedValueOnce(new Error('Browser cleanup failed'));
  expect(await clear()).toMatchObject({ ok: false });
  expect(storage).toHaveBeenCalledWith(7, { type: 'clearAllStorage', origin }, { frameId: 0 });
  getURL.mockReturnValue('moz-extension://test/');
  removeData.mockClear();
  storage.mockClear();
  expect(await clear()).toMatchObject({ ok: true });
  expect(removeData).not.toHaveBeenCalled();
  expect(storage).toHaveBeenCalledWith(7, { type: 'clearAllStorage', origin }, { frameId: 0 });
  storage.mockRejectedValueOnce(new Error('Content script unavailable'));
  expect(await clear()).toMatchObject({ ok: false, storageCleared: false });
  expect(removeData).not.toHaveBeenCalled();
});
