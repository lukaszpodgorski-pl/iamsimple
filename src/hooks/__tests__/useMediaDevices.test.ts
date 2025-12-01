import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useMediaDevices } from '../useMediaDevices'

describe('useMediaDevices', () => {
  let mockEnumerateDevices: any
  let setSelectedCameraId: any
  let setSelectedMicrophoneId: any

  beforeEach(() => {
    vi.clearAllMocks()
    setSelectedCameraId = vi.fn()
    setSelectedMicrophoneId = vi.fn()
    
    mockEnumerateDevices = vi.fn().mockResolvedValue([])
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        enumerateDevices: mockEnumerateDevices
      },
      configurable: true
    })
  })

  it('should initialize with empty device lists', () => {
    const { result } = renderHook(() =>
      useMediaDevices(false, false, false, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    expect(result.current.cameraDevices).toEqual([])
    expect(result.current.microphoneDevices).toEqual([])
  })

  it('should enumerate camera devices when camera is enabled', async () => {
    const mockCameras = [
      { deviceId: 'camera1', kind: 'videoinput', label: 'Camera 1', groupId: 'group1', toJSON: () => ({}) },
      { deviceId: 'camera2', kind: 'videoinput', label: 'Camera 2', groupId: 'group2', toJSON: () => ({}) }
    ] as MediaDeviceInfo[]

    mockEnumerateDevices.mockResolvedValue(mockCameras)

    const { result } = renderHook(() =>
      useMediaDevices(true, true, false, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    await waitFor(() => {
      expect(result.current.cameraDevices).toHaveLength(2)
    })

    expect(result.current.cameraDevices).toEqual(mockCameras)
    expect(setSelectedCameraId).toHaveBeenCalledWith('camera1')
  })

  it('should enumerate microphone devices when microphone is enabled', async () => {
    const mockMicrophones = [
      { deviceId: 'mic1', kind: 'audioinput', label: 'Microphone 1', groupId: 'group1', toJSON: () => ({}) },
      { deviceId: 'mic2', kind: 'audioinput', label: 'Microphone 2', groupId: 'group2', toJSON: () => ({}) }
    ] as MediaDeviceInfo[]

    mockEnumerateDevices.mockResolvedValue(mockMicrophones)

    const { result } = renderHook(() =>
      useMediaDevices(true, false, true, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    await waitFor(() => {
      expect(result.current.microphoneDevices).toHaveLength(2)
    })

    expect(result.current.microphoneDevices).toEqual(mockMicrophones)
    expect(setSelectedMicrophoneId).toHaveBeenCalledWith('mic1')
  })

  it('should enumerate both cameras and microphones when both enabled', async () => {
    const mockDevices = [
      { deviceId: 'camera1', kind: 'videoinput', label: 'Camera 1', groupId: 'group1', toJSON: () => ({}) },
      { deviceId: 'mic1', kind: 'audioinput', label: 'Microphone 1', groupId: 'group2', toJSON: () => ({}) },
      { deviceId: 'speaker1', kind: 'audiooutput', label: 'Speaker 1', groupId: 'group3', toJSON: () => ({}) }
    ] as MediaDeviceInfo[]

    mockEnumerateDevices.mockResolvedValue(mockDevices)

    const { result } = renderHook(() =>
      useMediaDevices(true, true, true, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    await waitFor(() => {
      expect(result.current.cameraDevices).toHaveLength(1)
      expect(result.current.microphoneDevices).toHaveLength(1)
    })

    expect(result.current.cameraDevices[0].deviceId).toBe('camera1')
    expect(result.current.microphoneDevices[0].deviceId).toBe('mic1')
  })

  it('should not auto-select camera if one is already selected', async () => {
    const mockCameras = [
      { deviceId: 'camera1', kind: 'videoinput', label: 'Camera 1', groupId: 'group1', toJSON: () => ({}) },
      { deviceId: 'camera2', kind: 'videoinput', label: 'Camera 2', groupId: 'group2', toJSON: () => ({}) }
    ] as MediaDeviceInfo[]

    mockEnumerateDevices.mockResolvedValue(mockCameras)

    const { result } = renderHook(() =>
      useMediaDevices(true, true, false, 'camera2', null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    await waitFor(() => {
      expect(result.current.cameraDevices).toHaveLength(2)
    })

    expect(setSelectedCameraId).not.toHaveBeenCalled()
  })

  it('should not auto-select microphone if one is already selected', async () => {
    const mockMicrophones = [
      { deviceId: 'mic1', kind: 'audioinput', label: 'Microphone 1', groupId: 'group1', toJSON: () => ({}) },
      { deviceId: 'mic2', kind: 'audioinput', label: 'Microphone 2', groupId: 'group2', toJSON: () => ({}) }
    ] as MediaDeviceInfo[]

    mockEnumerateDevices.mockResolvedValue(mockMicrophones)

    const { result } = renderHook(() =>
      useMediaDevices(true, false, true, null, 'mic2', setSelectedCameraId, setSelectedMicrophoneId)
    )

    await waitFor(() => {
      expect(result.current.microphoneDevices).toHaveLength(2)
    })

    expect(setSelectedMicrophoneId).not.toHaveBeenCalled()
  })

  it('should not enumerate devices when isOpen is false', async () => {
    renderHook(() =>
      useMediaDevices(false, true, true, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    expect(mockEnumerateDevices).not.toHaveBeenCalled()
  })

  it('should not enumerate devices when neither camera nor microphone is enabled', async () => {
    renderHook(() =>
      useMediaDevices(true, false, false, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    expect(mockEnumerateDevices).not.toHaveBeenCalled()
  })

  it('should handle enumeration error gracefully', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('Permission denied')
    mockEnumerateDevices.mockRejectedValue(error)

    const { result } = renderHook(() =>
      useMediaDevices(true, true, false, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error enumerating media devices:', error)
    })

    expect(result.current.cameraDevices).toEqual([])
    
    consoleErrorSpy.mockRestore()
  })

  it('should handle empty device list', async () => {
    mockEnumerateDevices.mockResolvedValue([])

    const { result } = renderHook(() =>
      useMediaDevices(true, true, true, null, null, setSelectedCameraId, setSelectedMicrophoneId)
    )

    await waitFor(() => {
      expect(mockEnumerateDevices).toHaveBeenCalled()
    })

    expect(result.current.cameraDevices).toEqual([])
    expect(result.current.microphoneDevices).toEqual([])
    expect(setSelectedCameraId).not.toHaveBeenCalled()
    expect(setSelectedMicrophoneId).not.toHaveBeenCalled()
  })

  it('should re-enumerate when isOpen changes to true', async () => {
    const mockCameras = [
      { deviceId: 'camera1', kind: 'videoinput', label: 'Camera 1', groupId: 'group1', toJSON: () => ({}) }
    ] as MediaDeviceInfo[]

    mockEnumerateDevices.mockResolvedValue(mockCameras)

    const { rerender } = renderHook(
      ({ isOpen }) => useMediaDevices(isOpen, true, false, null, null, setSelectedCameraId, setSelectedMicrophoneId),
      { initialProps: { isOpen: false } }
    )

    expect(mockEnumerateDevices).not.toHaveBeenCalled()

    rerender({ isOpen: true })

    await waitFor(() => {
      expect(mockEnumerateDevices).toHaveBeenCalled()
    })
  })

  it('should re-enumerate when camera is enabled', async () => {
    const mockCameras = [
      { deviceId: 'camera1', kind: 'videoinput', label: 'Camera 1', groupId: 'group1', toJSON: () => ({}) }
    ] as MediaDeviceInfo[]

    mockEnumerateDevices.mockResolvedValue(mockCameras)

    const { rerender } = renderHook(
      ({ cameraEnabled }) => useMediaDevices(true, cameraEnabled, false, null, null, setSelectedCameraId, setSelectedMicrophoneId),
      { initialProps: { cameraEnabled: false } }
    )

    expect(mockEnumerateDevices).not.toHaveBeenCalled()

    rerender({ cameraEnabled: true })

    await waitFor(() => {
      expect(mockEnumerateDevices).toHaveBeenCalled()
    })
  })
})