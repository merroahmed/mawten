import type { ReactNode } from 'react';
import { useGame, uid } from '../engine/store';
import type { GameState } from '../engine/types';
import { sfx } from '../engine/sound';

export function pinEvidence(p: GameState, evId: string): GameState {
  if (p.board.cards.some((c) => c.refId === evId)) return p;
  const n = p.board.cards.length;
  const x = 40 + (n % 5) * 230 + (Math.random() * 20 - 10);
  const y = 40 + Math.floor(n / 5) * 170 + (Math.random() * 16 - 8);
  return {
    ...p,
    marked: p.marked.includes(evId) ? p.marked : [...p.marked, evId],
    board: { ...p.board, cards: [...p.board.cards, { id: uid(), kind: 'evidence', refId: evId, x, y }] },
  };
}

/** A highlightable line of evidence inside a document. */
export default function Fact({ id, children, block }: { id: string; children: ReactNode; block?: boolean }) {
  const { s, set, L } = useGame();
  const on = s.marked.includes(id);
  const Tag = block ? 'div' : 'span';
  return (
    <Tag
      className={`fact ${on ? 'on' : ''} ${block ? 'block' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={on}
      title={on ? L('Highlighted — click to remove highlight', 'مميَّز — اضغط لإزالة التمييز') : L('Click to highlight as evidence', 'اضغط لتمييزه كدليل')}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a,input,textarea')) return;
        sfx.click();
        set((p) => ({ ...p, marked: on ? p.marked.filter((x) => x !== id) : [...p.marked, id] }));
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          (e.currentTarget as HTMLElement).click();
        }
      }}
    >
      {children}
    </Tag>
  );
}
