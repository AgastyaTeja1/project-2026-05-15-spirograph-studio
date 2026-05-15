import { describe, it, expect, vi, beforeEach } from 'vitest'
import { canvasToPNGDataURL, exportToPNG } from '../lib/export'

describe('canvasToPNGDataURL', () => {
  it('returns a data URL string from a canvas', () => {
    const canvas = { toDataURL: () => 'data:image/png;base64,abc' } as unknown as HTMLCanvasElement
    const url = canvasToPNGDataURL(canvas)
    expect(typeof url).toBe('string')
    expect(url.startsWith('data:image/')).toBe(true)
  })

  it('passes png format to toDataURL', () => {
    const spy = vi.fn(() => 'data:image/png;base64,xyz')
    const canvas = { toDataURL: spy } as unknown as HTMLCanvasElement
    canvasToPNGDataURL(canvas)
    expect(spy).toHaveBeenCalledWith('image/png')
  })
})

describe('exportToPNG', () => {
  let clickSpy: ReturnType<typeof vi.fn>
  let originalCreateElement: typeof document.createElement

  beforeEach(() => {
    clickSpy = vi.fn()
    originalCreateElement = document.createElement.bind(document)
  })

  it('creates and clicks a download link', () => {
    const fakeAnchor = { download: '', href: '', click: clickSpy }
    const fakeCtx = {
      fillStyle: '',
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    }
    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => fakeCtx,
      toDataURL: () => 'data:image/png;base64,abc',
    }

    const createElSpy = vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') return fakeCanvas as unknown as HTMLCanvasElement
      if (tag === 'a') return fakeAnchor as unknown as HTMLAnchorElement
      return originalCreateElement(tag)
    })

    const canvas = { width: 100, height: 100 } as HTMLCanvasElement
    exportToPNG(canvas, {
      format: 'png',
      width: 1200,
      height: 1200,
      backgroundColor: '#000000',
      includeGrid: false,
    })

    expect(clickSpy).toHaveBeenCalledOnce()
    createElSpy.mockRestore()
  })
})
