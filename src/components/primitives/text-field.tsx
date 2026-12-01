import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface OuranosTextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  hint?: string;
  error?: string;
}

export function OuranosTextField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: OuranosTextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId, props['aria-describedby']].filter(Boolean).join(' ') || undefined;

  return (
    <div className={['ouranos-field', className].filter(Boolean).join(' ')}>
      <label className="ouranos-field__label" htmlFor={inputId}>{label}</label>
      <input
        {...props}
        id={inputId}
        className="ouranos-field__control"
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={describedBy}
      />
      {hint && <p className="ouranos-field__hint" id={hintId}>{hint}</p>}
      {error && <p className="ouranos-field__error" id={errorId}>{error}</p>}
    </div>
  );
}
