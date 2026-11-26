import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPage, reloadForNewBuild } from './stale-build';

describe('stale build reload', () => {
  const reload = vi.fn();
  beforeEach(() => {
    sessionStorage.clear();
    reload.mockReset();
    vi.stubGlobal('location', { ...window.location, reload });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('returns the page when it loads', async () => {
    await expect(loadPage(async () => 'page')).resolves.toBe('page');
    expect(reload).not.toHaveBeenCalled();
  });

  it('reloads once when a page file is missing after a deploy', async () => {
    const pending = loadPage(() => Promise.reject(new TypeError('Failed to fetch dynamically imported module')));
    await Promise.resolve();
    await Promise.resolve();
    expect(reload).toHaveBeenCalledOnce();
    void pending; // never settles: the page is reloading
  });

  it('does not reload again within 30 seconds (no loop) and shows the error instead', async () => {
    const now = Date.now();
    expect(reloadForNewBuild(now - 10_000)).toBe(true);
    expect(reloadForNewBuild(now)).toBe(false);
    await expect(loadPage(() => Promise.reject(new TypeError('missing')))).rejects.toThrow('missing');
    expect(reload).toHaveBeenCalledOnce();
  });
});
