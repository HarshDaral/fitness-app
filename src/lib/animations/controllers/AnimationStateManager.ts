/**
 * AnimationStateManager Class
 * 
 * Manages component animation states and transitions with configurable
 * transition logic and state validation. Provides centralized control
 * over component state changes with smooth animations.
 * 
 * Requirements: 25.1, 25.2, 25.3, 25.4, 25.5
 */

import type { 
  AnimationState, 
  ComponentState, 
  StateTransition, 
  StateTransitionMap, 
  TransitionConfig 
} from '../types';
import { timingConfig } from '../config/timing';

/**
 * AnimationStateManager class for managing component animation states
 * 
 * Features:
 * - Define valid state transitions
 * - Manage current component state
 * - Provide smooth transitions between states
 * - Register custom transition animations
 * - Validate state changes
 * 
 * @example
 * ```typescript
 * const stateManager = new AnimationStateManager();
 * 
 * // Register custom transition
 * stateManager.registerTransition('idle', 'loading', {
 *   duration: 300,
 *   easing: 'easeOut',
 *   animation: { opacity: [1, 0.7], scale: [1, 0.98] }
 * });
 * 
 * // Change state with animation
 * await stateManager.setState('loading');
 * ```
 */
export class AnimationStateManager {
  private currentState: ComponentState = { type: 'idle' };
  private transitions = new Map<string, StateTransition>();
  private stateChangeCallbacks = new Set<(state: ComponentState) => void>();

  /**
   * Default state transition map defining valid state changes
   */
  private readonly defaultTransitionMap: StateTransitionMap = {
    idle: ['loading', 'disabled'],
    loading: ['success', 'error', 'idle'],
    success: ['idle'],
    error: ['idle', 'loading'],
    disabled: ['idle'],
  };

  /**
   * Get current component state
   */
  public getCurrentState(): ComponentState {
    return { ...this.currentState };
  }

  /**
   * Check if a state transition is valid
   * 
   * @param fromState - Current state type
   * @param toState - Target state type
   * @returns Whether the transition is valid
   */
  public isValidTransition(fromState: AnimationState, toState: AnimationState): boolean {
    const validTransitions = this.defaultTransitionMap[fromState];
    return validTransitions.includes(toState);
  }

  /**
   * Set component state with optional transition animation
   * 
   * @param newState - New component state
   * @param config - Optional transition configuration
   * @returns Promise that resolves when transition completes
   * 
   * @example
   * ```typescript
   * // Simple state change
   * await stateManager.setState({ type: 'loading' });
   * 
   * // State change with custom transition
   * await stateManager.setState(
   *   { type: 'success', message: 'Operation completed!' },
   *   { duration: 500, easing: 'bounce' }
   * );
   * ```
   */
  public async setState(
    newState: ComponentState, 
    config?: TransitionConfig
  ): Promise<void> {
    const fromState = this.currentState.type;
    const toState = newState.type;

    // Validate transition
    if (!this.isValidTransition(fromState, toState)) {
      console.warn(
        `Invalid state transition from "${fromState}" to "${toState}". ` +
        `Valid transitions from "${fromState}": ${this.defaultTransitionMap[fromState].join(', ')}`
      );
      return;
    }

    // Get transition configuration
    const transition = this.getTransition(fromState, toState, config);

    // Execute transition callbacks
    if (transition.onStart) {
      transition.onStart();
    }

    // Update current state
    const previousState = this.currentState;
    this.currentState = { ...newState };

    // Notify state change callbacks
    this.notifyStateChange(this.currentState);

    // Wait for transition duration
    if (transition.duration > 0) {
      await new Promise(resolve => setTimeout(resolve, transition.duration));
    }

    // Execute completion callback
    if (transition.onComplete) {
      transition.onComplete();
    }
  }

  /**
   * Get transition configuration for state change
   * 
   * @param fromState - Current state type
   * @param toState - Target state type
   * @param config - Optional custom configuration
   * @returns Complete transition configuration
   */
  public getTransition(
    fromState: AnimationState, 
    toState: AnimationState, 
    config?: TransitionConfig
  ): StateTransition {
    // Look for registered custom transition
    const transitionKey = `${fromState}->${toState}`;
    const customTransition = this.transitions.get(transitionKey);

    if (customTransition) {
      return {
        ...customTransition,
        ...config, // Override with provided config
      };
    }

    // Return default transition
    return {
      duration: config?.duration ?? timingConfig.durations.medium,
      easing: config?.easing ?? timingConfig.easing.default,
      animation: this.getDefaultAnimation(fromState, toState),
      onStart: config?.onStart,
      onComplete: config?.onComplete,
    };
  }

  /**
   * Register custom transition animation between states
   * 
   * @param fromState - Source state type
   * @param toState - Target state type
   * @param transition - Transition configuration
   * 
   * @example
   * ```typescript
   * stateManager.registerTransition('idle', 'loading', {
   *   duration: 300,
   *   easing: 'easeInOut',
   *   animation: {
   *     initial: { opacity: 1, scale: 1 },
   *     animate: { opacity: 0.7, scale: 0.98 }
   *   }
   * });
   * ```
   */
  public registerTransition(
    fromState: AnimationState, 
    toState: AnimationState, 
    transition: StateTransition
  ): void {
    const transitionKey = `${fromState}->${toState}`;
    this.transitions.set(transitionKey, transition);
  }

  /**
   * Unregister custom transition
   * 
   * @param fromState - Source state type
   * @param toState - Target state type
   */
  public unregisterTransition(fromState: AnimationState, toState: AnimationState): void {
    const transitionKey = `${fromState}->${toState}`;
    this.transitions.delete(transitionKey);
  }

  /**
   * Subscribe to state changes
   * 
   * @param callback - Function to call when state changes
   * @returns Unsubscribe function
   */
  public onStateChange(callback: (state: ComponentState) => void): () => void {
    this.stateChangeCallbacks.add(callback);
    
    return () => {
      this.stateChangeCallbacks.delete(callback);
    };
  }

  /**
   * Get default animation for state transition
   */
  private getDefaultAnimation(fromState: AnimationState, toState: AnimationState): any {
    // Define default animations for common transitions
    const animations: Record<string, any> = {
      'idle->loading': {
        initial: { opacity: 1, scale: 1 },
        animate: { opacity: 0.7, scale: 0.98 },
      },
      'loading->success': {
        initial: { opacity: 0.7, scale: 0.98 },
        animate: { opacity: 1, scale: 1 },
      },
      'loading->error': {
        initial: { opacity: 0.7, scale: 0.98 },
        animate: { opacity: 1, scale: 1, x: [0, -5, 5, -5, 5, 0] }, // Shake effect
      },
      'success->idle': {
        initial: { opacity: 1, scale: 1 },
        animate: { opacity: 1, scale: 1 },
      },
      'error->idle': {
        initial: { opacity: 1, scale: 1 },
        animate: { opacity: 1, scale: 1 },
      },
      'idle->disabled': {
        initial: { opacity: 1 },
        animate: { opacity: 0.5 },
      },
      'disabled->idle': {
        initial: { opacity: 0.5 },
        animate: { opacity: 1 },
      },
    };

    const key = `${fromState}->${toState}`;
    return animations[key] || {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
    };
  }

  /**
   * Notify all registered callbacks of state change
   */
  private notifyStateChange(newState: ComponentState): void {
    this.stateChangeCallbacks.forEach(callback => {
      try {
        callback(newState);
      } catch (error) {
        console.error('Error in state change callback:', error);
      }
    });
  }

  /**
   * Reset to idle state
   */
  public reset(): void {
    this.currentState = { type: 'idle' };
    this.notifyStateChange(this.currentState);
  }

  /**
   * Clear all registered transitions and callbacks
   */
  public destroy(): void {
    this.transitions.clear();
    this.stateChangeCallbacks.clear();
    this.reset();
  }

  /**
   * Get all registered transitions
   */
  public getRegisteredTransitions(): string[] {
    return Array.from(this.transitions.keys());
  }

  /**
   * Check if component is in a specific state
   */
  public isInState(state: AnimationState): boolean {
    return this.currentState.type === state;
  }

  /**
   * Check if component can transition to a specific state
   */
  public canTransitionTo(state: AnimationState): boolean {
    return this.isValidTransition(this.currentState.type, state);
  }
}