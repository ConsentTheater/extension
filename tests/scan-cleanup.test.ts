import { afterEach, expect, it, vi } from 'vitest';
import type { Report, TestResponse } from '../src/ui/types/messages';
import type { HarLog } from '../src/lib/har-types';

const origin = 'https://scan.example.test';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it.each(['clean', 'firefox', 'browser failure', 'storage blocked', 'storage retained', 'no content script'])('%s: records cleanup status before reload', async scenario => {
  vi.resetModules();
  vi.useFakeTimers();
  const session = new Map([['previous-choice', 'reject']]);
  const sessionStorage = {
    clear() {
      if (scenario === 'storage blocked') throw new Error('blocked');
      if (scenario !== 'storage retained') session.clear();
    },
    get length() { return session.size; }
  };
  const page = { sessionStorage, get top() { return this; } };
  vi.stubGlobal('window', page);
  vi.stubGlobal('location', new URL(origin));
  vi.stubGlobal('document', { readyState: 'loading', addEventListener: vi.fn() });
  vi.stubGlobal('MutationObserver', class {});
  vi.stubGlobal('__PLAYBILL_VERSION__', 'test');
  vi.stubGlobal('__EXTENSION_VERSION__', 'test');
  const event = { addListener: vi.fn() };
  const onMessage = { addListener: vi.fn() };
  const onBeforeRequest = { addListener: vi.fn() };
  const onCompleted = { addListener: vi.fn() };
  const reload = vi.fn(() => session.has('previous-choice'));
  const cached: Record<string, unknown> = {};
  const remove = vi.fn(async () => { if (scenario === 'browser failure') throw new Error('unavailable'); });
  vi.stubGlobal('chrome', {
    runtime: { onMessage, getURL: () => scenario === 'firefox' ? 'moz-extension://test/' : 'chrome-extension://test/', sendMessage: vi.fn().mockResolvedValue(undefined) },
    tabs: { get: async () => ({ url: origin }), reload, onUpdated: event, onRemoved: event,
      sendMessage: async (id: number, message: unknown, options: unknown) => {
        expect([id, options]).toEqual([7, { frameId: 0 }]);
        if (scenario === 'no content script') throw new Error('no receiver');
        const reply = vi.fn();
        onMessage.addListener.mock.calls[0][0](message, {}, reply);
        return reply.mock.calls[0]?.[0];
      } },
    cookies: { onChanged: event, getAllCookieStores: async () => [{ id: 'firefox-container-1', tabIds: [7] }] }, browsingData: { remove },
    storage: { session: { remove: vi.fn().mockResolvedValue(undefined),
      set: async (items: Record<string, unknown>) => Object.assign(cached, items), get: async () => cached } },
    webRequest: { onBeforeRequest, onCompleted, onSendHeaders: event, onHeadersReceived: event,
      onResponseStarted: event, onErrorOccurred: event }
  });
  await import('../src/content/content-script');
  await import('../src/background/background');
  const send = <T>(type: string) => new Promise<T>(resolve => onMessage.addListener.mock.calls[1][0]({ type, tabId: 7, origin }, {}, resolve));
  const result = await send<TestResponse>('runTest');
  expect(result.ok).toBe(true);
  if (scenario === 'firefox') {
    expect(remove).toHaveBeenCalledWith({ hostnames: ['scan.example.test'], cookieStoreId: 'firefox-container-1' },
      { cookies: true, localStorage: true, indexedDB: true });
  } else {
    expect(remove).toHaveBeenCalledWith({ origins: [origin] }, expect.objectContaining({ cookies: true }));
  }
  expect(reload.mock.results.map(call => call.value)).toEqual([!['clean', 'firefox', 'browser failure'].includes(scenario)]);
  const request = { tabId: 7, requestId: '1', url: origin + '/pixel', method: 'GET', timeStamp: Date.now() };
  for (const [listener] of onBeforeRequest.addListener.mock.calls) listener(request);
  onCompleted.addListener.mock.calls[0][0](request);
  await vi.runAllTimersAsync();
  const { report } = await send<{ report: Report }>('getReport');
  const { har } = await send<{ har: HarLog }>('getHar');
  expect(har.log.entries.map(e => e.request.url)).toEqual([request.url]);
  expect(report.mode).toBe('scan');
  if (scenario === 'clean') expect(result.cleanupWarning).toBeUndefined();
  else expect(result.cleanupWarning).toMatch(/first visit/i);
  expect(report.cleanupWarning).toBe(result.cleanupWarning);
  expect(har.log.comment).toBe(result.cleanupWarning);
});
