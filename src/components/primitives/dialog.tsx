import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

export interface OuranosDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
}

export function OuranosDialog({ open, onOpenChange, title, eyebrow, children }: OuranosDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="ouranos-dialog"
      aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onOpenChange(false); }}
      onClose={() => { if (open) onOpenChange(false); }}
      onClick={event => { if (event.target === event.currentTarget) onOpenChange(false); }}
    >
      <div className="ouranos-dialog__content">
        <button className="ouranos-dialog__close" type="button" aria-label="Close dialog" onClick={() => onOpenChange(false)}>×</button>
        {eyebrow && <span className="ouranos-dialog__eyebrow">{eyebrow}</span>}
        <h2 className="ouranos-dialog__title" id={titleId}>{title}</h2>
        <div className="ouranos-dialog__body">{children}</div>
      </div>
    </dialog>
  );
}
