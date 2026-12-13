import { useStore } from '../engine/store';

/** Ground floor of Palm Palace, traced from Yasin's manuscript (case 003). */
export default function PalacePlan() {
  const { L } = useStore();
  const room = (x: number, y: number, w: number, h: number, label: string, sub?: string, hl?: boolean) => (
    <g className={hl ? 'room hl' : 'room'}>
      <rect x={x} y={y} width={w} height={h} />
      <text x={x + w / 2} y={y + h / 2 - (sub ? 6 : 0)}>{label}</text>
      {sub && <text className="sub" x={x + w / 2} y={y + h / 2 + 12}>{sub}</text>}
    </g>
  );
  return (
    <figure className="plan palace-plan" dir="ltr">
      <svg viewBox="0 0 720 440" role="img" aria-label={L('Ground floor plan of Palm Palace', 'مخطط الطابق الأرضي لقصر النخيل')}>
        <defs>
          <pattern id="hatch-palace" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" />
          </pattern>
        </defs>
        {/* garden */}
        <rect className="flowerbed" x="20" y="60" width="140" height="320" />
        <text x="90" y="200">{L('Back garden', 'الحديقة الخلفية')}</text>
        <text className="tiny" x="90" y="216">CAM-04</text>
        <line className="gwall" x1="20" y1="60" x2="20" y2="380" />
        <line className="window" x1="20" y1="318" x2="20" y2="342" />
        <text className="tiny" x="70" y="332">{L('small old door', 'باب قديم صغير')}</text>

        <rect className="outline" x="160" y="60" width="540" height="320" />
        {room(160, 60, 110, 110, L('Terrace', 'التراس'), 'CAM-05')}
        {room(160, 170, 110, 210, L('Back wing', 'الجناح الخلفي'), 'CAM-06')}
        {room(270, 60, 120, 110, L('Security room', 'غرفة الأمن'))}
        {room(390, 60, 150, 110, L('Archive room', 'غرفة الأرشيف'))}
        {room(270, 170, 270, 50, L('Library corridor', 'ممر المكتبة'), 'CAM-02 · CAM-03')}
        {room(310, 220, 230, 160, L('LIBRARY', 'المكتبة'), L('3 bookcases', '3 أرفف'), true)}
        {room(540, 60, 160, 140, L('Entrance hall', 'البهو'), 'CAM-01')}
        {room(540, 200, 160, 90, L('Reception', 'الاستقبال'))}
        {room(540, 290, 160, 90, L('Guest room', 'غرفة الضيوف'))}

        {/* the wall the manuscript draws too thick */}
        <rect className="thick" x="270" y="220" width="40" height="160" />
        <line className="faint" x1="290" y1="226" x2="290" y2="374" />
        <text className="tiny wall-t" x="290" y="398">1.9 m</text>
        <text className="tiny" x="425" y="398">{L('other walls ≈ 0.45 m', 'باقي الجدران ≈ 0.45 م')}</text>

        {/* bookcases */}
        <rect className="shelf" x="330" y="223" width="60" height="8" />
        <text className="tiny" x="360" y="240">1</text>
        <rect className="shelf" x="400" y="223" width="60" height="8" />
        <text className="tiny" x="430" y="240">2</text>
        <rect className="shelf" x="313" y="250" width="8" height="100" />
        <text className="tiny" x="330" y="300">3</text>

        {/* doors, panel, windows */}
        <line className="door" x1="490" y1="220" x2="515" y2="220" />
        <text className="tiny door-t" x="470" y="212">{L('library door', 'باب المكتبة')}</text>
        <rect className="panel" x="274" y="186" width="10" height="16" />
        <text className="tiny door-t" x="288" y="208">{L('electrical panel', 'اللوحة الكهربائية')}</text>
        <line className="window" x1="360" y1="380" x2="400" y2="380" />
        <line className="window" x1="450" y1="380" x2="490" y2="380" />
        <text className="tiny" x="425" y="368">{L('windows (barred)', 'نوافذ (بقضبان)')}</text>
        <line className="door" x1="160" y1="125" x2="160" y2="150" />
        <line className="door" x1="700" y1="110" x2="700" y2="140" />
        <text className="tiny" x="670" y="100">{L('main gate', 'البوابة')}</text>
        <text className="north" x="690" y="30">N ↑</text>
      </svg>
      <figcaption>{L('Traced from the old manuscript; not to scale. One wall is drawn far thicker than the rest.', 'منقول من المخطوطة القديمة، وليس بمقياس رسم. أحد الجدران مرسوم أسمك بكثير من الباقي.')}</figcaption>
    </figure>
  );
}
