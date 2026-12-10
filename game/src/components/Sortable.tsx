import { useRef, useState, type ReactNode, type HTMLAttributes } from 'react';
import { sfx } from '../engine/sound';

/**
 * Pointer-based sortable list (mouse + touch + pen) with keyboard support
 * (focus the handle, then ↑/↓ to move).
 */
export default function SortableList<T extends { id: string }>({
  items,
  onChange,
  render,
  className = '',
  label,
}: {
  items: T[];
  onChange: (next: T[]) => void;
  render: (item: T, index: number, handle: HTMLAttributes<HTMLElement>, dragging: boolean) => ReactNode;
  className?: string;
  label: string;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= itemsRef.current.length || from === to) return;
    const next = [...itemsRef.current];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    itemsRef.current = next;
    onChange(next);
    sfx.type();
  };

  const onPointerMove = (e: PointerEvent) => {
    const list = listRef.current;
    if (!list || !dragIdRef.current) return;
    const kids = Array.from(list.children) as HTMLElement[];
    const from = itemsRef.current.findIndex((x) => x.id === dragIdRef.current);
    let to = from;
    kids.forEach((k, i) => {
      const r = k.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      if (i < from && e.clientY < mid) to = Math.min(to, i);
      if (i > from && e.clientY > mid) to = Math.max(to, i);
    });
    if (to !== from) move(from, to);
    // auto-scroll near edges
    const sc = list.closest('.scroll-y') as HTMLElement | null;
    if (sc) {
      const r = sc.getBoundingClientRect();
      if (e.clientY < r.top + 40) sc.scrollTop -= 12;
      else if (e.clientY > r.bottom - 40) sc.scrollTop += 12;
    }
  };
  const dragIdRef = useRef<string | null>(null);
  const end = () => {
    dragIdRef.current = null;
    setDragId(null);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', end);
  };

  return (
    <ol className={`sortable ${className}`} ref={listRef} aria-label={label}>
      {items.map((it, i) => {
        const handle: HTMLAttributes<HTMLElement> = {
          role: 'button',
          tabIndex: 0,
          'aria-label': document.documentElement.lang === 'ar' ? `نقل العنصر ${i + 1}. استخدم الأسهم.` : `Move item ${i + 1}. Use arrow keys.`,
          onPointerDown: (e) => {
            e.preventDefault();
            dragIdRef.current = it.id;
            setDragId(it.id);
            sfx.click();
            window.addEventListener('pointermove', onPointerMove);
            window.addEventListener('pointerup', end);
          },
          onKeyDown: (e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              move(i, i - 1);
              requestAnimationFrame(() => (listRef.current?.children[i - 1]?.querySelector('[data-handle]') as HTMLElement | null)?.focus());
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              move(i, i + 1);
              requestAnimationFrame(() => (listRef.current?.children[i + 1]?.querySelector('[data-handle]') as HTMLElement | null)?.focus());
            }
          },
          // @ts-expect-error data attribute
          'data-handle': true,
          style: { touchAction: 'none', cursor: 'grab' },
        };
        return (
          <li key={it.id} className={dragId === it.id ? 'dragging' : ''}>
            {render(it, i, handle, dragId === it.id)}
          </li>
        );
      })}
    </ol>
  );
}
