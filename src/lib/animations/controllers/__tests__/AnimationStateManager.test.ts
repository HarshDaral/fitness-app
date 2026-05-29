/**
 * AnimationStateManager Unit Tests
 * 
 * Tests for the AnimationStateManager class that manages component
 * animation states and transitions.
 * 
 * Requirements: 25.1, 25.2, 25.3, 25.4, 25.5
 */

import { AnimationStateManager } from '../AnimationStateManager';
import type { AnimationState, ComponentState } from '../../types';

describe('AnimationStateManager', () => {
  let stateManager: AnimationStateManager;

  beforeEach(() => {
    stateManager = new AnimationStateManager();
  });

  afterEach(() => {
    stateManager.destroy();
  });

  describe('State Transition Map', () => {
    it('should define valid state transitions', () => {
      // Requirement 25.1: State transition map is defined
      expect(stateManager.isValidTransition('idle', 'loading')).toBe(true);
      expect(stateManager.isValidTransition('idle', 'disabled')).toBe(true);
      expect(stateManager.isValidTransition('loading', 'success')).toBe(true);
      expect(stateManager.isValidTransition('loading', 'error')).toBe(true);
      expect(stateManager.isValidTransition('loading', 'idle')).toBe(true);
      expect(stateManager.isValidTransition('success', 'idle')).toBe(true);
      expect(stateManager.isValidTransition('error', 'idle')).toBe(true);
      expect(stateManager.isValidTransition('error', 'loading')).toBe(true);
      expect(stateManager.isValidTransition('disabled', 'idle')).toBe(true);
    });

    it('should reject invalid state transitions', () => {
      expect(stateManager.isValidTransition('idle', 'success')).toBe(false);
      expect(stateManager.isValidTransition('idle', 'error')).toBe(false);
      expect(stateManager.isValidTransition('success', 'loading')).toBe(false);
      expect(stateManager.isValidTransition('disabled', 'loading')).toBe(false);
    });
  });

  describe('setState Method', () => {
    it('should change state with valid transition', async () => {
      // Requirement 25.2: setState method with transition logic
      const newState: ComponentState = { type: 'loading' };
      await stateManager.setState(newState);
      
      expect(stateManager.getCurrentState()).toEqual(newState);
    });

    it('should reject invalid state transitions', async () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      const invalidState: ComponentState = { type: 'success' };
      await stateManager.setState(invalidState);
      
      // State should not change
      expect(stateManager.getCurrentState().type).toBe('idle');
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });

    it('should execute transition callbacks', async () => {
      const onStart = jest.fn();
      const onComplete = jest.fn();
      
      await stateManager.setState(
        { type: 'loading' },
        { onStart, onComplete, duration: 10 }
      );
      
      expect(onStart).toHaveBeenCalled();
      expect(onComplete).toHaveBeenCalled();
    });

    it('should notify state change listeners', async () => {
      const listener = jest.fn();
      stateManager.onStateChange(listener);
      
      await stateManager.setState({ type: 'loading' });
      
      expect(listener).toHaveBeenCalledWith({ type: 'loading' });
    });

    it('should handle state with additional data', async () => {
      const successState: ComponentState = { 
        type: 'success', 
        message: 'Operation completed!' 
      };
      
      await stateManager.setState({ type: 'loading' });
      await stateManager.setState(successState);
      
      expect(stateManager.getCurrentState()).toEqual(successState);
    });
  });

  describe('getTransition Method', () => {
    it('should return default transition configuration', () => {
      // Requirement 25.3: getTransition method
      const transition = stateManager.getTransition('idle', 'loading');
      
      expect(transition).toHaveProperty('duration');
      expect(transition).toHaveProperty('easing');
      expect(transition).toHaveProperty('animation');
      expect(transition.duration).toBeGreaterThan(0);
    });

    it('should return custom transition when registered', () => {
      const customTransition = {
        duration: 500,
        easing: 'easeInOut',
        animation: { initial: { opacity: 1 }, animate: { opacity: 0.5 } }
      };
      
      stateManager.registerTransition('idle', 'loading', customTransition);
      const transition = stateManager.getTransition('idle', 'loading');
      
      expect(transition.duration).toBe(500);
      expect(transition.easing).toBe('easeInOut');
    });

    it('should override with provided config', () => {
      const transition = stateManager.getTransition('idle', 'loading', {
        duration: 1000
      });
      
      expect(transition.duration).toBe(1000);
    });
  });

  describe('registerTransition Method', () => {
    it('should register custom transition', () => {
      // Requirement 25.4: registerTransition method
      const customTransition = {
        duration: 300,
        easing: 'bounce',
        animation: { initial: { scale: 1 }, animate: { scale: 1.1 } }
      };
      
      stateManager.registerTransition('idle', 'loading', customTransition);
      
      const registeredTransitions = stateManager.getRegisteredTransitions();
      expect(registeredTransitions).toContain('idle->loading');
    });

    it('should allow unregistering transitions', () => {
      const customTransition = {
        duration: 300,
        easing: 'bounce',
        animation: { initial: { scale: 1 }, animate: { scale: 1.1 } }
      };
      
      stateManager.registerTransition('idle', 'loading', customTransition);
      stateManager.unregisterTransition('idle', 'loading');
      
      const registeredTransitions = stateManager.getRegisteredTransitions();
      expect(registeredTransitions).not.toContain('idle->loading');
    });
  });

  describe('State Management', () => {
    it('should check if in specific state', () => {
      expect(stateManager.isInState('idle')).toBe(true);
      expect(stateManager.isInState('loading')).toBe(false);
    });

    it('should check if can transition to state', () => {
      expect(stateManager.canTransitionTo('loading')).toBe(true);
      expect(stateManager.canTransitionTo('success')).toBe(false);
    });

    it('should reset to idle state', async () => {
      await stateManager.setState({ type: 'loading' });
      stateManager.reset();
      
      expect(stateManager.getCurrentState().type).toBe('idle');
    });
  });

  describe('State Change Callbacks', () => {
    it('should subscribe and unsubscribe to state changes', async () => {
      const listener = jest.fn();
      const unsubscribe = stateManager.onStateChange(listener);
      
      await stateManager.setState({ type: 'loading' });
      expect(listener).toHaveBeenCalledTimes(1);
      
      unsubscribe();
      await stateManager.setState({ type: 'success' });
      expect(listener).toHaveBeenCalledTimes(1); // Should not be called again
    });

    it('should handle errors in callbacks gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const faultyListener = jest.fn(() => {
        throw new Error('Callback error');
      });
      
      stateManager.onStateChange(faultyListener);
      await stateManager.setState({ type: 'loading' });
      
      // Should not throw, just log error
      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(stateManager.getCurrentState().type).toBe('loading');
      
      consoleErrorSpy.mockRestore();
    });
  });

  describe('Requirement 25.5: Consistent Timing', () => {
    it('should apply consistent transition timing', () => {
      // Test multiple transitions have consistent timing structure
      const transition1 = stateManager.getTransition('idle', 'loading');
      const transition2 = stateManager.getTransition('loading', 'success');
      const transition3 = stateManager.getTransition('error', 'idle');
      
      // All should have duration and easing
      expect(transition1.duration).toBeGreaterThan(0);
      expect(transition2.duration).toBeGreaterThan(0);
      expect(transition3.duration).toBeGreaterThan(0);
      
      expect(transition1.easing).toBeDefined();
      expect(transition2.easing).toBeDefined();
      expect(transition3.easing).toBeDefined();
    });
  });

  describe('Complete State Transition Flow', () => {
    it('should handle complete idle -> loading -> success flow', async () => {
      const states: ComponentState[] = [];
      stateManager.onStateChange((state) => states.push({ ...state }));
      
      // idle -> loading
      await stateManager.setState({ type: 'loading' });
      expect(stateManager.isInState('loading')).toBe(true);
      
      // loading -> success
      await stateManager.setState({ type: 'success', message: 'Done!' });
      expect(stateManager.isInState('success')).toBe(true);
      
      // success -> idle
      await stateManager.setState({ type: 'idle' });
      expect(stateManager.isInState('idle')).toBe(true);
      
      expect(states).toHaveLength(3);
    });

    it('should handle error recovery flow', async () => {
      // idle -> loading
      await stateManager.setState({ type: 'loading' });
      
      // loading -> error
      await stateManager.setState({ type: 'error', error: 'Failed!' });
      expect(stateManager.isInState('error')).toBe(true);
      
      // error -> loading (retry)
      await stateManager.setState({ type: 'loading' });
      expect(stateManager.isInState('loading')).toBe(true);
      
      // loading -> success
      await stateManager.setState({ type: 'success' });
      expect(stateManager.isInState('success')).toBe(true);
    });
  });
});
