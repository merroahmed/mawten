import type { Block, CaseData, CaseDoc } from '../engine/types';
import { useStore } from '../engine/store';
import { PicView } from './Pic';
import FloorPlan from './FloorPlan';
import PalacePlan from './PalacePlan';
import Inspect from './Inspect';
import Scraps from './Scraps';
import Recorder from './Recorder';

/** One document drawn as a police paper. */
export default function DocPage({ doc, agency, c }: { doc: CaseDoc; agency: CaseData['agency']; c?: CaseData }) {
  const { L, t } = useStore();
  return (
    <article className="paper-doc">
      <header className="letterhead">
        <span className="crest" aria-hidden>
          <svg viewBox="0 0 40 46"><path d="M20 2l16 6v14c0 11-7 18-16 22C11 40 4 33 4 22V8z" /><path d="M20 10l3 7 7 .5-5.5 4.6 1.8 7.4L20 25.6l-6.3 3.9 1.8-7.4L10 17.5l7-.5z" /></svg>
        </span>
        <div>
          <b>{t(agency.name)}</b>
          <span>{t(agency.unit)}</span>
        </div>
        <span className="doc-no">№ {doc.number}</span>
      </header>
      <div className="doc-head">
        {doc.portrait && (
          <figure className="polaroid">
            <PicView pic={doc.portrait} fit="cover" focus="50% 22%" />
            <span className="clip" aria-hidden />
          </figure>
        )}
        <div>
          <h2>{t(doc.title)}</h2>
          <p className="doc-code">{t(doc.code)}</p>
        </div>
        {doc.classified && <span className="stamp doc-classified">{L('CONFIDENTIAL', 'سرّي للغاية')}</span>}
      </div>
      {doc.blocks.map((b, i) => (
        <BlockView key={i} b={b} c={c} />
      ))}
      <footer className="doc-foot">
        <span>{agency.ref} · {t(doc.title)}</span>
        <span>{L('Page', 'صفحة')} {doc.number}</span>
      </footer>
    </article>
  );
}

function BlockView({ b, c }: { b: Block; c?: CaseData }) {
  const { L, t } = useStore();
  switch (b.type) {
    case 'heading':
      return <h3 className="doc-h">{t(b.text)}</h3>;
    case 'p':
      return <p className="doc-p">{t(b.text)}</p>;
    case 'fields':
      return (
        <dl className="doc-fields">
          {b.rows.map(([k, v], i) => (
            <div key={i}>
              <dt>{t(k)}</dt>
              <dd>{t(v)}</dd>
            </div>
          ))}
        </dl>
      );
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul';
      return (
        <Tag className="doc-list">
          {b.items.map((x, i) => (
            <li key={i}>{t(x)}</li>
          ))}
        </Tag>
      );
    }
    case 'table':
      return (
        <div className="doc-table-wrap">
          <table className={`doc-table ${b.mono ? 'mono' : ''}`}>
            <thead>
              <tr>{b.head.map((h, i) => <th key={i}>{t(h)}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className={b.highlight?.includes(i) ? 'hl' : ''}>
                  {r.map((cell, j) => (
                    <td key={j} dir={typeof cell === 'string' ? 'ltr' : undefined}>{typeof cell === 'string' ? cell : t(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'transcript':
      return (
        <div className="transcript">
          {b.lines.map((l, i) => (
            <p key={i} className={l.q ? 'q' : 'a'}>
              <b>{l.q ? t(b.who.q) : t(b.who.a)}:</b> {t(l.text)}
            </p>
          ))}
        </div>
      );
    case 'email':
      return (
        <div className="email">
          <div className="email-head">
            <span><b>{L('From', 'من')}:</b> <bdi>{b.from}</bdi></span>
            <span><b>{L('To', 'إلى')}:</b> <bdi>{b.to}</bdi></span>
            <span><b>{L('Date', 'التاريخ')}:</b> <bdi>{b.date}</bdi></span>
            <span><b>{L('Subject', 'الموضوع')}:</b> {t(b.subject)}</span>
          </div>
          <div className="email-body">{t(b.body)}</div>
        </div>
      );
    case 'chat':
      return (
        <div className="chat">
          <div className="chat-owner">{t(b.owner)}</div>
          {b.messages.map((m, i) => (
            <div key={i} className={`msg ${m.out ? 'out' : 'in'}`}>
              <span className="msg-who"><bdi>{m.out ? `${L('To', 'إلى')}: ${t(m.from)}` : `${L('From', 'من')}: ${t(m.from)}`}</bdi></span>
              <span className="msg-text">{t(m.text)}</span>
              <span className="msg-meta">{m.time}{m.meta ? ` · ${t(m.meta)}` : ''}</span>
            </div>
          ))}
        </div>
      );
    case 'photo':
      return (
        <figure className={`doc-photo ${b.wide ? 'wide' : ''}`}>
          <PicView pic={b.pic} />
          <figcaption>{t(b.caption)}</figcaption>
        </figure>
      );
    case 'handwritten':
      return <p className="handwritten">{t(b.text)}</p>;
    case 'note':
      return <p className="margin-note">{t(b.text)}</p>;
    case 'stamp':
      return <div className="stamp-row"><span className={`stamp ${b.tone === 'blue' ? 'blue' : ''}`}>{t(b.text)}</span></div>;
    case 'cctv':
      return (
        <figure className={`cctv ${b.lost ? 'lost' : ''}`}>
          <div className="cctv-screen">
            <PicView pic={b.pic} fit="cover" />
            <span className="cctv-scan" aria-hidden />
            {b.lost && <span className="cctv-lost" dir="ltr">NO SIGNAL</span>}
            <span className="cctv-cam" dir="ltr"><i /> {b.cam} · REC</span>
            <span className="cctv-time" dir="ltr">{b.date ? `${b.date} ` : ''}{b.time}</span>
          </div>
          <figcaption>
            <b dir="ltr">{b.cam}</b> · <bdi dir="ltr">{b.time}</bdi> · {t(b.place)}
            <span>{t(b.text)}</span>
          </figcaption>
        </figure>
      );
    case 'plan':
      return b.which === 'palace' ? <PalacePlan /> : <FloorPlan />;
    case 'inspect':
      return <Inspect pic={b.pic} caption={b.caption} spots={b.spots} />;
    case 'scraps':
      return c?.puzzles?.scraps ? <Scraps c={c} /> : null;
    case 'recorder':
      return c?.puzzles?.recorder ? <Recorder c={c} /> : null;
    case 'divider':
      return <hr className="doc-hr" />;
  }
}
