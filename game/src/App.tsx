import { useEffect, useRef, useState } from 'react';
import { useGame } from './engine/store';
import { sfx } from './engine/sound';
import Intro from './components/Intro';
import Room from './components/Room';
import CaseClosed from './components/CaseClosed';

export default function App() {
  const { s, set, stage, toast, L } = useGame();
  const [showClosed, setShowClosed] = useState(false);
  const prevStage = useRef(stage);

  // Stage transitions → feedback
  useEffect(() => {
    if (stage > prevStage.current) {
      if (stage === 3) {
        sfx.unlock();
        toast(L('New evidence released: 08 · Storage Inspection Report', 'تم الإفراج عن دليل جديد: 08 · تقرير فحص المخزن'), 'gold');
      } else if (stage === 4) {
        sfx.unlock();
        toast(L('Final Investigation Report is now open', 'تقرير التحقيق النهائي متاح الآن'), 'gold');
      } else if (stage < 5) {
        toast(L('Investigation stage complete', 'اكتملت مرحلة من التحقيق'), 'teal');
      }
    }
    prevStage.current = stage;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, toast]);

  if (!s.introSeen) {
    return <Intro onBegin={() => set((p) => ({ ...p, introSeen: true }))} />;
  }
  return (
    <>
      <Room onShowResult={() => setShowClosed(true)} />
      {showClosed && s.result && <CaseClosed onClose={() => setShowClosed(false)} />}
    </>
  );
}
