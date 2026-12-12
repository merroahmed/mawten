import { useStore } from '../engine/store';

/** Ground floor of Black Manor, drawn as an architect's plan. */
export default function FloorPlan() {
  const { L } = useStore();
  const room = (x: number, y: number, w: number, h: number, label: string, sub?: string, hl?: boolean) => (
    <g className={hl ? 'room hl' : 'room'}>
      <rect x={x} y={y} width={w} height={h} />
      <text x={x + w / 2} y={y + h / 2 - (sub ? 6 : 0)}>{label}</text>
      {sub && <text className="sub" x={x + w / 2} y={y + h / 2 + 12}>{sub}</text>}
    </g>
  );
  return (
    <figure className="plan" dir="ltr">
      <svg viewBox="0 0 720 460" role="img" aria-label={L('Ground floor plan of Black Manor', 'مخطط الطابق الأرضي لقصر بلاك')}>
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" />
          </pattern>
        </defs>
        <rect className="outline" x="20" y="60" width="680" height="330" />
        {room(30, 70, 110, 200, L('Conservatory', 'البيت الزجاجي'), L('glass', 'زجاجي'))}
        {room(140, 70, 230, 200, L('Grand Ballroom', 'قاعة الحفل'), L('CAM-2', 'CAM-2'))}
        <rect className="gallery" x="150" y="210" width="110" height="55" />
        <text className="tiny" x="205" y="232">{L('gallery · bar', 'الشرفة · البار')}</text>
        <text className="tiny" x="205" y="246">{L('card table', 'طاولة الورق')}</text>
        {room(370, 70, 110, 200, L('Entrance Hall', 'البهو'), L('stairs', 'الدرج'))}
        {room(480, 200, 210, 70, L('East corridor', 'الممر الشرقي'), L('CAM-3 (out of order)', 'CAM-3 (معطلة)'))}
        {room(480, 70, 120, 130, L('STUDY', 'المكتب'), 'STUDY-01', true)}
        {room(600, 70, 90, 130, L('Library', 'المكتبة'))}
        {room(140, 300, 550, 40, L('Service corridor', 'ممر الخدمة'))}
        {room(250, 340, 130, 45, L("Butler's pantry", 'مخزن كبير الخدم'), L('card hook', 'خطّاف البطاقة'))}
        {room(380, 340, 170, 45, L('Kitchen', 'المطبخ'), 'CAM-4')}
        {/* doors */}
        <line className="door" x1="160" y1="270" x2="160" y2="300" />
        <text className="tiny door-t" x="166" y="290">{L('service door', 'باب الخدمة')}</text>
        <line className="door" x1="670" y1="270" x2="670" y2="300" />
        <line className="door" x1="535" y1="200" x2="560" y2="200" />
        {/* front */}
        <rect className="porch" x="380" y="20" width="90" height="40" />
        <text className="tiny" x="425" y="38">{L('portico (roofed)', 'رواق مسقوف')}</text>
        <text className="tiny" x="425" y="52">CAM-1</text>
        <rect className="flowerbed" x="480" y="22" width="120" height="34" />
        <text className="tiny" x="540" y="43">{L('flowerbed', 'حوض الزهور')}</text>
        <line className="window" x1="500" y1="60" x2="580" y2="60" />
        <text className="tiny win-t" x="540" y="74">{L('study window', 'نافذة المكتب')}</text>
        {/* route */}
        <path className="route" d="M165 285 L165 320 L670 320 L670 235 L548 235 L548 204" />
        <text className="tiny route-t" x="420" y="315">{L('≈ 1 min from the bar to the study', '≈ دقيقة واحدة من البار إلى المكتب')}</text>
        <text className="north" x="690" y="30">N ↑</text>
      </svg>
      <figcaption>{L('Not to scale. Upstairs: bedrooms and the master suite (stairs in the entrance hall).', 'ليس بمقياس رسم. الطابق العلوي: غرف النوم والجناح الرئيسي (الدرج في البهو).')}</figcaption>
    </figure>
  );
}
