import { useId, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

export interface OuranosTabItem { id: string; label: string; content: ReactNode; disabled?: boolean; }
export interface OuranosTabsProps { items: OuranosTabItem[]; value: string; onValueChange: (value: string) => void; label: string; }

export function OuranosTabs({ items, value, onValueChange, label }: OuranosTabsProps) {
  const id = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabledIndices = items.map((item, index) => item.disabled ? -1 : index).filter(index => index >= 0);
  const requestedIndex = items.findIndex(item => item.id === value && !item.disabled);
  const selectedIndex = requestedIndex >= 0 ? requestedIndex : (enabledIndices[0] ?? -1);
  const active = selectedIndex >= 0 ? items[selectedIndex] : undefined;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!enabledIndices.length) return;
    const currentPosition = enabledIndices.indexOf(index);
    let nextPosition = currentPosition;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextPosition = (Math.max(currentPosition, 0) + 1) % enabledIndices.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextPosition = (Math.max(currentPosition, 0) - 1 + enabledIndices.length) % enabledIndices.length;
    else if (event.key === 'Home') nextPosition = 0;
    else if (event.key === 'End') nextPosition = enabledIndices.length - 1;
    else return;
    event.preventDefault();
    const nextIndex = enabledIndices[nextPosition];
    onValueChange(items[nextIndex].id);
    refs.current[nextIndex]?.focus();
  };

  return <div className="ouranos-tabs">
    <div className="ouranos-tabs__list" role="tablist" aria-label={label}>
      {items.map((item, index) => <button key={item.id} ref={node => { refs.current[index] = node; }} type="button" role="tab" id={`${id}-tab-${item.id}`} aria-controls={`${id}-panel-${item.id}`} aria-selected={index === selectedIndex} tabIndex={index === selectedIndex ? 0 : -1} disabled={item.disabled} className="ouranos-tabs__tab" onClick={() => onValueChange(item.id)} onKeyDown={event => onKeyDown(event, index)}>{item.label}</button>)}
    </div>
    {active && <div className="ouranos-tabs__panel" role="tabpanel" id={`${id}-panel-${active.id}`} aria-labelledby={`${id}-tab-${active.id}`} tabIndex={0}>{active.content}</div>}
  </div>;
}
