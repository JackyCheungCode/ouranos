import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface OuranosCheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> { label: string; hint?: string; }
export interface OuranosRadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> { label: string; hint?: string; }

export function OuranosCheckbox({ label, hint, id, className, ...props }: OuranosCheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return <label className={['ouranos-choice', className].filter(Boolean).join(' ')} htmlFor={inputId}>
    <input {...props} id={inputId} type="checkbox" className="ouranos-choice__input" />
    <span className="ouranos-choice__indicator" aria-hidden="true" />
    <span className="ouranos-choice__copy"><span className="ouranos-choice__label">{label}</span>{hint && <span className="ouranos-choice__hint">{hint}</span>}</span>
  </label>;
}

export function OuranosRadio({ label, hint, id, className, ...props }: OuranosRadioProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return <label className={['ouranos-choice', 'ouranos-choice--radio', className].filter(Boolean).join(' ')} htmlFor={inputId}>
    <input {...props} id={inputId} type="radio" className="ouranos-choice__input" />
    <span className="ouranos-choice__indicator" aria-hidden="true" />
    <span className="ouranos-choice__copy"><span className="ouranos-choice__label">{label}</span>{hint && <span className="ouranos-choice__hint">{hint}</span>}</span>
  </label>;
}
