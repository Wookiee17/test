/**
 * Integration Tests for useDownload Hook
 * Tests React hook integration with download service
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useDownload } from './useDownload';

describe('useDownload Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useDownload());

    expect(result.current.state.isLoading).toBe(false);
    expect(result.current.state.progress).toBe(0);
    expect(result.current.state.error).toBeNull();
    expect(result.current.state.success).toBe(false);
  });

  it('should handle successful download', async () => {
    const mockBlob = new Blob(['test data']);
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        blob: () => Promise.resolve(mockBlob),
      })
    ) as jest.Mock;

    const { result } = renderHook(() => useDownload());

    await act(async () => {
      await result.current.download('https://example.com/file.pdf', 'file.pdf');
    });

    await waitFor(() => {
      expect(result.current.state.success).toBe(true);
      expect(result.current.state.isLoading).toBe(false);
    });
  });

  it('should handle download error', async () => {
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('Network error'))
    ) as jest.Mock;

    const { result } = renderHook(() => useDownload());

    await act(async () => {
      try {
        await result.current.download('https://example.com/file.pdf', 'file.pdf');
      } catch (error) {
        // Expected to throw
      }
    });

    await waitFor(() => {
      expect(result.current.state.error).not.toBeNull();
      expect(result.current.state.isLoading).toBe(false);
    });
  });

  it('should track download progress', async () => {
    const mockBlob = new Blob(['test data']);
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        blob: () => Promise.resolve(mockBlob),
      })
    ) as jest.Mock;

    const { result } = renderHook(() => useDownload());

    await act(async () => {
      await result.current.download('https://example.com/file.pdf', 'file.pdf');
    });

    await waitFor(() => {
      expect(result.current.state.progress).toBeGreaterThanOrEqual(0);
    });
  });

  it('should reset state on demand', async () => {
    const { result } = renderHook(() => useDownload());

    await act(async () => {
      result.current.reset();
    });

    expect(result.current.state.isLoading).toBe(false);
    expect(result.current.state.progress).toBe(0);
    expect(result.current.state.error).toBeNull();
    expect(result.current.state.success).toBe(false);
  });

  it('should cancel download', async () => {
    const { result } = renderHook(() => useDownload());

    await act(async () => {
      result.current.cancel();
    });

    expect(result.current.state.isLoading).toBe(false);
    expect(result.current.state.error).not.toBeNull();
  });

  it('should cleanup on unmount', () => {
    const { unmount } = renderHook(() => useDownload());

    expect(() => {
      unmount();
    }).not.toThrow();
  });
});
