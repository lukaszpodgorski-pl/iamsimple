import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { useDragDrop } from '../useDragDrop'

describe('useDragDrop', () => {
  it('should initialize with isDragging false', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    expect(result.current.isDragging).toBe(false)
  })

  it('should set isDragging to true on drag enter', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    const mockEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        items: [{ kind: 'file' }]
      }
    } as unknown as React.DragEvent

    act(() => {
      result.current.dragHandlers.onDragEnter(mockEvent)
    })

    expect(result.current.isDragging).toBe(true)
    expect(mockEvent.preventDefault).toHaveBeenCalled()
    expect(mockEvent.stopPropagation).toHaveBeenCalled()
  })

  it('should not set isDragging if no items in dataTransfer', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    const mockEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        items: []
      }
    } as unknown as React.DragEvent

    act(() => {
      result.current.dragHandlers.onDragEnter(mockEvent)
    })

    expect(result.current.isDragging).toBe(false)
  })

  it('should handle multiple drag enter and leave events correctly', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    const mockEnterEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        items: [{ kind: 'file' }]
      }
    } as unknown as React.DragEvent

    const mockLeaveEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn()
    } as unknown as React.DragEvent

    // First enter
    act(() => {
      result.current.dragHandlers.onDragEnter(mockEnterEvent)
    })
    expect(result.current.isDragging).toBe(true)

    // Second enter (nested element)
    act(() => {
      result.current.dragHandlers.onDragEnter(mockEnterEvent)
    })
    expect(result.current.isDragging).toBe(true)

    // First leave (still over parent)
    act(() => {
      result.current.dragHandlers.onDragLeave(mockLeaveEvent)
    })
    expect(result.current.isDragging).toBe(true)

    // Second leave (left completely)
    act(() => {
      result.current.dragHandlers.onDragLeave(mockLeaveEvent)
    })
    expect(result.current.isDragging).toBe(false)
  })

  it('should call preventDefault and stopPropagation on drag over', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    const mockEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn()
    } as unknown as React.DragEvent

    act(() => {
      result.current.dragHandlers.onDragOver(mockEvent)
    })

    expect(mockEvent.preventDefault).toHaveBeenCalled()
    expect(mockEvent.stopPropagation).toHaveBeenCalled()
  })

  it('should handle file drop and call onFilesDropped', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    const mockFile1 = new File(['content1'], 'file1.txt', { type: 'text/plain' })
    const mockFile2 = new File(['content2'], 'file2.txt', { type: 'text/plain' })

    const mockEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        files: [mockFile1, mockFile2]
      }
    } as unknown as React.DragEvent

    // Set dragging state first
    const mockEnterEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        items: [{ kind: 'file' }]
      }
    } as unknown as React.DragEvent

    act(() => {
      result.current.dragHandlers.onDragEnter(mockEnterEvent)
    })

    expect(result.current.isDragging).toBe(true)

    act(() => {
      result.current.dragHandlers.onDrop(mockEvent)
    })

    expect(result.current.isDragging).toBe(false)
    expect(onFilesDropped).toHaveBeenCalledWith([mockFile1, mockFile2])
    expect(mockEvent.preventDefault).toHaveBeenCalled()
    expect(mockEvent.stopPropagation).toHaveBeenCalled()
  })

  it('should not call onFilesDropped if no files', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    const mockEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        files: []
      }
    } as unknown as React.DragEvent

    act(() => {
      result.current.dragHandlers.onDrop(mockEvent)
    })

    expect(result.current.isDragging).toBe(false)
    expect(onFilesDropped).not.toHaveBeenCalled()
  })

  it('should reset state when reset is called', () => {
    const onFilesDropped = vi.fn()
    const { result } = renderHook(() => useDragDrop(onFilesDropped))

    const mockEnterEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        items: [{ kind: 'file' }]
      }
    } as unknown as React.DragEvent

    // Set dragging state
    act(() => {
      result.current.dragHandlers.onDragEnter(mockEnterEvent)
      result.current.dragHandlers.onDragEnter(mockEnterEvent)
    })

    expect(result.current.isDragging).toBe(true)

    // Reset
    act(() => {
      result.current.reset()
    })

    expect(result.current.isDragging).toBe(false)
  })
})