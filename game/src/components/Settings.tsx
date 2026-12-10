import { useState } from 'react';
import { useGame } from '../engine/store';
import { companions } from './Companion';
import Modal from './Modal';
import LangToggle from './LangToggle';

export default function Settings({ onClose }: { onClose: () => void }) {
  const { s, set, reset, L } = useGame();
  const [confirm, setConfirm] = useState(false);
  return (
    <Modal title={L('Game settings', 'إعدادات اللعبة')} onClose={onClose}>
      <div className="settings">
        <label className="field">
          <span>{L('Investigator name (for your certificate)', 'اسم المحقق (للشهادة)')}</span>
          <input value={s.playerName} maxLength={40} onChange={(e) => set((p) => ({ ...p, playerName: e.target.value }))} placeholder={L('Your name', 'اسمك')} />
        </label>
        <div className="field">
          <span>{L('Language', 'اللغة')}</span>
          <LangToggle />
        </div>
        <div className="field">
          <span>{L('Companion', 'الرفيق')}</span>
          <div className="comp-pick" role="radiogroup" aria-label={L('Companion', 'الرفيق')}>
            {companions.map((c) => (
              <button
                key={c.id}
                role="radio"
                aria-checked={s.companionId === c.id}
                className={s.companionId === c.id ? 'on' : ''}
                onClick={() => set((p) => ({ ...p, companionId: c.id }))}
              >
                <img src={c.img} alt="" />
                <span>{L(c.name, c.nameAr)}</span>
              </button>
            ))}
          </div>
        </div>
        <label className="check">
          <input type="checkbox" checked={!s.muted} onChange={(e) => set((p) => ({ ...p, muted: !e.target.checked }))} /> {L('Sound effects', 'المؤثرات الصوتية')}
        </label>
        <div className="settings-row">
          <button className="btn-ghost" onClick={() => set((p) => ({ ...p, introSeen: false }))}>{L('Replay intro', 'إعادة المقدمة')}</button>
          {!confirm ? (
            <button className="btn-danger" onClick={() => setConfirm(true)}>{L('Restart case…', 'إعادة بدء القضية…')}</button>
          ) : (
            <span className="confirm">
              {L('Erase all notes, board and progress?', 'مسح كل الملاحظات واللوحة والتقدم؟')}{' '}
              <button className="btn-danger" onClick={() => { reset(); onClose(); }}>{L('Yes, restart', 'نعم، أعد البدء')}</button>{' '}
              <button className="btn-ghost" onClick={() => setConfirm(false)}>{L('Cancel', 'إلغاء')}</button>
            </span>
          )}
        </div>
        <p className="fineprint">{L('Progress is saved automatically in this browser only.', 'يتم حفظ التقدم تلقائيًا في هذا المتصفح فقط.')}</p>
      </div>
    </Modal>
  );
}
