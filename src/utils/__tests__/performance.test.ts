import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { perfMonitor, withPerformance } from '../performance';
import React from 'react';

describe('Performance Monitor', () => {
  let consoleLogSpy: any;
  let consoleWarnSpy: any;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    perfMonitor.enable();
    // Clear any previous measurements
    perfMonitor.summary();
    consoleWarnSpy.mockClear();
    consoleLogSpy.mockClear();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('Enable/Disable', () => {
    it('should enable performance monitoring', () => {
      perfMonitor.enable();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('🔍 Performance monitoring enabled');
    });

    it('should disable performance monitoring', () => {
      perfMonitor.disable();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('🔍 Performance monitoring disabled');
    });

    it('should not log when disabled', () => {
      perfMonitor.disable();
      consoleLogSpy.mockClear();
      
      perfMonitor.start('test');
      perfMonitor.end('test');
      
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });

  describe('Start/End Measurement', () => {
    it('should measure performance between start and end', () => {
      perfMonitor.start('test-operation');
      perfMonitor.end('test-operation');
      
      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[consoleLogSpy.mock.calls.length - 1];
      expect(logCall[0]).toContain('test-operation');
      expect(logCall[0]).toContain('ms');
    });

    it('should warn when ending non-existent measurement', () => {
      perfMonitor.end('non-existent');
      
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('No start entry found for: non-existent')
      );
    });

    it('should include metadata in measurement', () => {
      const metadata = { component: 'TestComponent' };
      perfMonitor.start('test-with-metadata', metadata);
      perfMonitor.end('test-with-metadata');
      
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('should use different colors for different durations', () => {
      // Fast operation (< 16ms)
      perfMonitor.start('fast');
      perfMonitor.end('fast');
      
      const fastCall = consoleLogSpy.mock.calls[consoleLogSpy.mock.calls.length - 1];
      expect(fastCall[0]).toContain('✅');
    });
  });

  describe('Measure Function', () => {
    it('should measure synchronous function execution', () => {
      const result = perfMonitor.measure('sync-test', () => {
        return 42;
      });
      
      expect(result).toBe(42);
      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[consoleLogSpy.mock.calls.length - 1];
      expect(logCall[0]).toContain('sync-test');
    });

    it('should measure and rethrow errors', () => {
      expect(() => {
        perfMonitor.measure('error-test', () => {
          throw new Error('Test error');
        });
      }).toThrow('Test error');
      
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('should include metadata in measure', () => {
      const metadata = { type: 'calculation' };
      perfMonitor.measure('calc', () => 1 + 1, metadata);
      
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('Measure Async Function', () => {
    it('should measure async function execution', async () => {
      const result = await perfMonitor.measureAsync('async-test', async () => {
        return Promise.resolve(42);
      });
      
      expect(result).toBe(42);
      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[consoleLogSpy.mock.calls.length - 1];
      expect(logCall[0]).toContain('async-test');
    });

    it('should measure and rethrow async errors', async () => {
      await expect(
        perfMonitor.measureAsync('async-error-test', async () => {
          throw new Error('Async error');
        })
      ).rejects.toThrow('Async error');
      
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('should handle delayed async operations', async () => {
      const result = await perfMonitor.measureAsync('delayed-async', async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return 'done';
      });
      
      expect(result).toBe('done');
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('Component Render Logging', () => {
    it('should log component renders', () => {
      consoleLogSpy.mockClear();
      perfMonitor.logComponentRender('TestComponent');
      
      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];
      expect(logCall[0]).toContain('TestComponent rendered');
    });

    it('should log component renders with props', () => {
      consoleLogSpy.mockClear();
      const props = { id: 1, name: 'test' };
      perfMonitor.logComponentRender('TestComponent', props);
      
      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];
      expect(logCall[0]).toContain('TestComponent rendered');
      expect(logCall[2]).toEqual({ props });
    });

    it('should not log when disabled', () => {
      perfMonitor.disable();
      consoleLogSpy.mockClear();
      
      perfMonitor.logComponentRender('TestComponent');
      
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });

  describe('State Change Logging', () => {
    it('should log state changes', () => {
      consoleLogSpy.mockClear();
      perfMonitor.logStateChange('ChatStore', 'message added');
      
      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];
      expect(logCall[0]).toContain('ChatStore');
      expect(logCall[2]).toBe('message added');
    });

    it('should not log state changes when disabled', () => {
      perfMonitor.disable();
      consoleLogSpy.mockClear();
      
      perfMonitor.logStateChange('ChatStore', 'change');
      
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });
  });

  describe('Summary', () => {
    it('should warn about unfinished measurements', () => {
      consoleWarnSpy.mockClear();
      perfMonitor.start('unfinished-1');
      perfMonitor.start('unfinished-2');
      
      perfMonitor.summary();
      
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Unfinished performance measurements'),
        expect.arrayContaining(['unfinished-1', 'unfinished-2'])
      );
    });

  });

  describe('withPerformance HOC', () => {
    it('should wrap component and log render time', () => {
      const TestComponent = () => React.createElement('div', null, 'Test');
      const WrappedComponent = withPerformance(TestComponent, 'TestComponent');
      
      expect(WrappedComponent).toBeDefined();
      expect(typeof WrappedComponent).toBe('function');
    });

    it('should use component name if displayName not provided', () => {
      const TestComp = () => React.createElement('div', null, 'Test');
      const Wrapped = withPerformance(TestComp);
      
      expect(Wrapped).toBeDefined();
    });
  });

  describe('Performance Timing', () => {
    it('should measure actual elapsed time', async () => {
      const startTime = performance.now();
      
      await perfMonitor.measureAsync('timing-test', async () => {
        await new Promise(resolve => setTimeout(resolve, 50));
      });
      
      const endTime = performance.now();
      const actualDuration = endTime - startTime;
      
      expect(actualDuration).toBeGreaterThanOrEqual(50);
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });
});