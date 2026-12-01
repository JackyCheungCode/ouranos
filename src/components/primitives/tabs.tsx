import { useId, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

export interface OuranosTabItem { id: string; label: string; content: ReactNode; disabled?: boolean; }
export interface OuranosTabsProps { items: OuranosTabItem[]; value: string; onValueChange: (value: string) => void; label: string; }

export function OuranosTabs({ items, value, onValueChange, label }: OuranosTabsProps) {
  const id = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(0, items.findIndex(item => item.id === value));
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = items.map((item, i) => item.disabled ? -1 : i).filter(i => i >= 0);
    if (!enabled.length) return;
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = enabled[(enabled.indexOf(index) + 1) % enabled.length];
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = enabled[(enabled.indexOf(index) - 1 + enabled.length) % enabled.length];
    else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled[enabled.length - 1];
    else return;
    event.preventDefault();
    onValueChange(items[next].id);
    refs.current[next]?.focus();
  };
  const active = items[selectedIndex];
  return <div className="ouranos-tabs">
    <div className="ouranos-tabs__list" role="tablist" aria-label={label}>
      {items.map((item, index) => <button key={item.id} ref={node => { refs.current[index] = node; }} type="button" role="tab" id={`${id}-tab-${item.id}`} aria-controls={`${id}-panel-${item.id}`} aria-selected={item.id === value} tabIndex={item.id === value ? 0 : -1} disabled={item.disabled} className="ouranos-tabs__tab" onClick={() => onValueChange(item.id)} onKeyDown={event => onKeyDown(event, index)}>{item.label}</button>)}
    </div>
    {active && <div className="ouranos-tabs__panel" role="tabpanel" id={`${id}-panel-${active.id}`} aria-labelledby={`${id}-tab-${active.id}`} tabIndex={0}>{active.content}</div>}
  </div>;
}
