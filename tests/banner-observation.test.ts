import { afterEach, beforeEach, expect, it, vi } from 'vitest';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

async function loadFrame(sendMessage: ReturnType<typeof vi.fn>, subframe = false, readyState = 'complete') {
  vi.resetModules();
  const banner = {
    id: 'onetrust-banner-sdk', innerText: 'Cookie choices', addEventListener: vi.fn(),
    getBoundingClientRect: () => ({ height: 100, width: 400 }), querySelectorAll: () => []
  };
  const document = { readyState, documentElement: {}, querySelector: vi.fn(() => banner), addEventListener: vi.fn() };
  const observe = vi.fn();
  vi.stubGlobal('MutationObserver', class { observe = observe; disconnect() {} });
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('document', document);
  vi.stubGlobal('window', { get top() { return subframe ? {} : this; } });
  vi.stubGlobal('chrome', { runtime: { onMessage: { addListener: vi.fn() }, sendMessage } });
  await import('../src/content/content-script');
  return { document, observe, banner };
}

it.each(['inactive', 'unavailable'])('does not observe banners when the Test is %s', async status => {
  const send = status === 'inactive' ? vi.fn().mockResolvedValue({ ok: false }) : vi.fn().mockRejectedValue(new Error('no receiver'));
  const { document, observe, banner } = await loadFrame(send, false, status === 'inactive' ? 'complete' : 'loading');
  expect(document.querySelector).not.toHaveBeenCalled();
  expect(document.addEventListener).not.toHaveBeenCalled();
  expect(observe).not.toHaveBeenCalled();
  expect(banner.addEventListener).not.toHaveBeenCalled();
  expect(send.mock.calls).toEqual([[{ type: 'canObserveBanner' }]]);
});

it('allows the tested tab and its cross-origin frames, not a tab named in the payload', async () => {
  vi.resetModules();
  vi.stubGlobal('__PLAYBILL_VERSION__', 'test');
  vi.stubGlobal('__EXTENSION_VERSION__', 'test');
  const url = 'https://shop.example.test';
  const event = { addListener: vi.fn() };
  const onMessage = { addListener: vi.fn() };
  const get = vi.fn(async () => ({ url }));
  vi.stubGlobal('chrome', {
    runtime: { onMessage, sendMessage: vi.fn().mockResolvedValue(undefined) },
    tabs: { get, reload: vi.fn(), sendMessage: async () => ({ ok: true }), onUpdated: event, onRemoved: event },
    cookies: { onChanged: event }, browsingData: { remove: vi.fn() },
    webRequest: { onBeforeRequest: event, onCompleted: event, onSendHeaders: event, onHeadersReceived: event,
      onResponseStarted: event, onErrorOccurred: event }
  });
  await import('../src/background/background');
  const dispatch = (message: object, sender = {}) => new Promise(resolve => onMessage.addListener.mock.calls[0][0](message, sender, resolve));
  const query = { type: 'canObserveBanner', tabId: 7 };
  expect(await dispatch(query, { tab: { id: 7, url } })).toEqual({ ok: false });
  expect(await dispatch({ type: 'runTest', tabId: 7, origin: url })).toMatchObject({ ok: true });
  get.mockClear();
  expect(await dispatch(query, {})).toEqual({ ok: false });
  expect(await dispatch(query, { tab: { id: 7 } })).toEqual({ ok: false });
  expect(await dispatch(query, { tab: { id: 8, url } })).toEqual({ ok: false });
  expect(await dispatch(query, { tab: { id: 7, url: 'https://unrelated.test' } })).toEqual({ ok: false });

  for (const frameId of [0, 1]) {
    if (frameId) {
      await vi.runAllTimersAsync();
      expect(await dispatch({ type: 'getState', tabId: 7 })).toMatchObject({ phase: 'monitoring' });
    }
    const sender = { tab: { id: 7, url }, frameId, url: frameId ? 'https://cmp.test/frame' : url };
    const send = vi.fn((message: object) => dispatch(message, sender));
    const { document, observe, banner } = await loadFrame(send, frameId !== 0, frameId ? 'loading' : 'complete');
    if (frameId) {
      expect(document.addEventListener).toHaveBeenCalledWith('DOMContentLoaded', expect.any(Function), { once: true });
      document.addEventListener.mock.calls[0][1]();
    }
    expect(observe).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ type: 'bannerDetected' }));
    const [eventType, click, capture] = banner.addEventListener.mock.calls[0];
    expect([eventType, capture]).toEqual(['click', true]);
    click({ target: { closest: () => ({ textContent: 'Reject' }) } });
    expect(send).toHaveBeenCalledWith({ type: 'consentResolved', action: 'reject' });
  }
  expect(get).not.toHaveBeenCalled();
});