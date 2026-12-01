import { afterEach, expect, it, vi } from 'vitest';
import type { HarLog } from '../src/lib/har-types';

const origin = 'https://shop.example.test';
const tabId = 7;

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('exports only the selected origin, before and after a worker restart', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('__PLAYBILL_VERSION__', 'test');
  vi.stubGlobal('__EXTENSION_VERSION__', 'test');
  const saved: Record<string, unknown> = {};
  let url: string | undefined = origin;
  async function boot() {
    vi.resetModules();
    const event = { addListener: vi.fn() };
    const onMessage = { addListener: vi.fn() };
    const onBeforeRequest = { addListener: vi.fn() };
    const onCompleted = { addListener: vi.fn() };
    vi.stubGlobal('chrome', {
      tabs: { get: async () => ({ url }), reload: vi.fn(), onUpdated: event, onRemoved: event },
      cookies: { onChanged: event }, browsingData: { remove: vi.fn() },
      runtime: { onMessage, sendMessage: vi.fn().mockResolvedValue(undefined) },
      webRequest: { onBeforeRequest, onCompleted, onSendHeaders: event, onHeadersReceived: event,
        onResponseStarted: event, onErrorOccurred: event },
      storage: { session: {
        get: async (key: string) => ({ [key]: saved[key] }),
        set: async (items: Record<string, unknown>) => Object.assign(saved, structuredClone(items)),
        remove: async (key: string) => { delete saved[key]; }
      } }
    });
    await import('../src/background/background');
    const send = (type: string, selectedOrigin = origin) => new Promise<{ har?: HarLog | null }>(resolve =>
      onMessage.addListener.mock.calls[0][0]({ type, tabId, origin: selectedOrigin }, {}, resolve));
    return { send, onBeforeRequest, onCompleted };
  }
  const worker = await boot();
  await worker.send('runTest');
  const request = { tabId, requestId: '1', url: 'https://cdn.example.test/image.png', method: 'GET', timeStamp: Date.now() };
  for (const [listener] of worker.onBeforeRequest.addListener.mock.calls) listener(request);
  worker.onCompleted.addListener.mock.calls[0][0](request);
  await vi.runAllTimersAsync();
  url = 'https://other.test';
  expect((await worker.send('getHar', url)).har).toBeNull();
  const restarted = await boot();
  for (url of ['https://other.test', 'http://shop.example.test', origin + ':8443']) {
    expect((await restarted.send('getHar', url)).har).toBeNull();
  }
  expect((await restarted.send('getHar', origin)).har).toBeNull();
  url = origin + '/another-page';
  expect((await restarted.send('getHar', 'https://other.test')).har).toBeNull();
  const { har } = await restarted.send('getHar');
  expect(har?.log.entries.map(e => e.request.url)).toEqual([request.url]);
  expect((await worker.send('getHar')).har).toEqual(har);
  url = undefined;
  expect((await restarted.send('getHar')).har).toBeNull();
  url = origin;
  Object.assign(saved, { 'ctHar:7': har });
  expect((await restarted.send('getHar')).har).toBeNull();
});
