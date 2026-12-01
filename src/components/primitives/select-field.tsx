import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';

export interface OuranosSelectOption { label: string; value: string; disabled?: boolean; }
export interface OuranosSelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label: string;
  options: OuranosSelectOption[];
  hint?: string;
  error?: string;
  placeholder?: string;
}

export function OuranosSelectField({ label, options, hint, error, placeholder, id, className, ...props }: OuranosSelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [hintId, errorId, props['aria-describedby']].filter(Boolean).join(' ') || undefined;
  return (
    <div className={['ouranos-field', className].filter(Boolean).join(' ')}>
      <label className="ouranos-field__label" htmlFor={selectId}>{label}</label>
      <select {...props} id={selectId} className="ouranos-field__control" aria-invalid={error ? true : props['aria-invalid']} aria-describedby={describedBy}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
      </select>
      {hint && <p className="ouranos-field__hint" id={hintId}>{hint}</p>}
      {error && <p className="ouranos-field__error" id={errorId}>{error}</p>}
    </div>
  );
}
