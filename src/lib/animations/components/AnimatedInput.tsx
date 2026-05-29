/**
 * AnimatedInput Component
 * 
 * Form input with animated floating label, glow effects, and validation animations.
 * Provides premium UX with smooth transitions and visual feedback.
 * 
 * Requirements: 19.1, 19.2, 19.3, 19.4, 19.5
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { animationConfig } from '../config';

// ============================================================================
// Types
// ============================================================================

export type ValidationState = 'idle' | 'validating' | 'success' | 'error';

export interface AnimatedInputProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  placeholder?: string;
  error?: string;
  success?: boolean;
  disabled?: boolean;
  required?: boolean;
  validationState?: ValidationState;
  className?: string;
}

// ============================================================================
// AnimatedInput Component
// ============================================================================

/**
 * AnimatedInput Component
 * 
 * Features:
 * - Floating label that animates upward on focus
 * - Glow effect on focus with neon green accent
 * - Shake animation for validation failure (400ms)
 * - Checkmark icon with scale-in for validation success
 * - Border color transitions within 200ms
 * - Smooth transitions for all states
 * 
 * Requirements:
 * - 19.1: Implement glow effect on focus
 * - 19.2: Animate floating label upward on focus
 * - 19.3: Implement shake animation for validation failure (400ms)
 * - 19.4: Display checkmark icon with scale-in for validation success
 * - 19.5: Transition border colors within 200ms
 * 
 * Usage:
 * ```tsx
 * const [email, setEmail] = useState('');
 * const [error, setError] = useState('');
 * 
 * <AnimatedInput
 *   id="email"
 *   label="Email Address"
 *   type="email"
 *   value={email}
 *   onChange={setEmail}
 *   error={error}
 *   required
 * />
 * ```
 */
export const AnimatedInput: React.FC<AnimatedInputProps> = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  onFocus,
  placeholder,
  error,
  success,
  disabled = false,
  required = false,
  validationState = 'idle',
  className = '',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [shouldShake, setShouldShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Trigger shake animation when error changes
  useEffect(() => {
    if (error) {
      setShouldShake(true);
      const timer = setTimeout(() => setShouldShake(false), 400);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  // Determine if label should float
  const shouldFloat = isFocused || value.length > 0;

  // Determine border color based on state
  const getBorderColor = () => {
    if (disabled) return 'border-gray-600';
    if (error) return 'border-red-500';
    if (success || validationState === 'success') return 'border-green-500';
    if (isFocused) return 'border-primary';
    return 'border-gray-700';
  };

  // Determine glow color based on state
  const getGlowColor = () => {
    if (error) return 'rgba(239, 68, 68, 0.3)'; // red
    if (success || validationState === 'success') return 'rgba(16, 185, 129, 0.3)'; // green
    return 'rgba(16, 185, 129, 0.3)'; // primary green
  };

  return (
    <div className={`relative ${className}`}>
      {/* Input Container */}
      <motion.div
        className="relative"
        animate={shouldShake ? {
          x: [0, -10, 10, -10, 10, 0],
          transition: { duration: 0.4 }
        } : {}}
      >
        {/* Input Field */}
        <input
          ref={inputRef}
          id={id}
          type={type}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={shouldFloat ? placeholder : ''}
          disabled={disabled}
          required={required}
          className={`
            w-full px-4 py-3 bg-gray-900/50 rounded-lg
            border-2 ${getBorderColor()}
            text-white placeholder-gray-500
            outline-none
            transition-all duration-200
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}
            ${isFocused && !error ? 'shadow-lg' : ''}
          `}
          style={{
            boxShadow: isFocused && !error && !disabled
              ? `0 0 20px ${getGlowColor()}`
              : undefined,
          }}
        />

        {/* Floating Label */}
        <motion.label
          htmlFor={id}
          className={`
            absolute left-4 pointer-events-none
            transition-colors duration-200
            ${error ? 'text-red-400' : success || validationState === 'success' ? 'text-green-400' : isFocused ? 'text-primary' : 'text-gray-400'}
            ${disabled ? 'opacity-50' : ''}
          `}
          animate={{
            top: shouldFloat ? '-0.75rem' : '0.75rem',
            fontSize: shouldFloat ? '0.75rem' : '1rem',
            backgroundColor: shouldFloat ? '#111827' : 'transparent',
            paddingLeft: shouldFloat ? '0.5rem' : '0',
            paddingRight: shouldFloat ? '0.5rem' : '0',
          }}
          transition={{
            duration: 0.2,
            ease: 'easeOut',
          }}
        >
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </motion.label>

        {/* Success Checkmark Icon */}
        <AnimatePresence>
          {(success || validationState === 'success') && !error && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'backOut' }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Icon */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-red-400"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Spinner */}
        <AnimatePresence>
          {validationState === 'validating' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <motion.div
                className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mt-2 text-sm text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// AnimatedTextarea Component
// ============================================================================

export interface AnimatedTextareaProps extends Omit<AnimatedInputProps, 'type'> {
  rows?: number;
  maxLength?: number;
  showCharCount?: boolean;
}

/**
 * AnimatedTextarea Component
 * 
 * Textarea variant with same animation features as AnimatedInput.
 */
export const AnimatedTextarea: React.FC<AnimatedTextareaProps> = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  onFocus,
  placeholder,
  error,
  success,
  disabled = false,
  required = false,
  rows = 4,
  maxLength,
  showCharCount = false,
  className = '',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [shouldShake, setShouldShake] = useState(false);

  useEffect(() => {
    if (error) {
      setShouldShake(true);
      const timer = setTimeout(() => setShouldShake(false), 400);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const shouldFloat = isFocused || value.length > 0;

  const getBorderColor = () => {
    if (disabled) return 'border-gray-600';
    if (error) return 'border-red-500';
    if (success) return 'border-green-500';
    if (isFocused) return 'border-primary';
    return 'border-gray-700';
  };

  const getGlowColor = () => {
    if (error) return 'rgba(239, 68, 68, 0.3)';
    if (success) return 'rgba(16, 185, 129, 0.3)';
    return 'rgba(16, 185, 129, 0.3)';
  };

  return (
    <div className={`relative ${className}`}>
      <motion.div
        className="relative"
        animate={shouldShake ? {
          x: [0, -10, 10, -10, 10, 0],
          transition: { duration: 0.4 }
        } : {}}
      >
        <textarea
          id={id}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={shouldFloat ? placeholder : ''}
          disabled={disabled}
          required={required}
          rows={rows}
          maxLength={maxLength}
          className={`
            w-full px-4 py-3 bg-gray-900/50 rounded-lg
            border-2 ${getBorderColor()}
            text-white placeholder-gray-500
            outline-none resize-none
            transition-all duration-200
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}
            ${isFocused && !error ? 'shadow-lg' : ''}
          `}
          style={{
            boxShadow: isFocused && !error && !disabled
              ? `0 0 20px ${getGlowColor()}`
              : undefined,
          }}
        />

        <motion.label
          htmlFor={id}
          className={`
            absolute left-4 pointer-events-none
            transition-colors duration-200
            ${error ? 'text-red-400' : success ? 'text-green-400' : isFocused ? 'text-primary' : 'text-gray-400'}
            ${disabled ? 'opacity-50' : ''}
          `}
          animate={{
            top: shouldFloat ? '-0.75rem' : '0.75rem',
            fontSize: shouldFloat ? '0.75rem' : '1rem',
            backgroundColor: shouldFloat ? '#111827' : 'transparent',
            paddingLeft: shouldFloat ? '0.5rem' : '0',
            paddingRight: shouldFloat ? '0.5rem' : '0',
          }}
          transition={{
            duration: 0.2,
            ease: 'easeOut',
          }}
        >
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </motion.label>

        {showCharCount && maxLength && (
          <div className="absolute right-3 bottom-3 text-xs text-gray-500">
            {value.length} / {maxLength}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mt-2 text-sm text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// Exports
// ============================================================================

export default AnimatedInput;
