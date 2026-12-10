// ───────────────────────────────────────────────────────────────
// CONFIDENTIAL — answer key for Case 001.
//
// This module is imported ONLY by the evaluation service
// (src/engine/reportService.ts). The UI never renders it before the
// report is submitted.
//
// SECURITY NOTE: in this front-end-only build the answer key is
// still shipped inside the JavaScript bundle, so a determined player
// could read it with dev tools. When MAWTEN gets a backend, move this
// file to the server and replace LocalReportService with an HTTP call
// (see reportService.ts). Nothing else in the game needs to change.
// ───────────────────────────────────────────────────────────────

export const solution001 = {
  suspect: 'sarah',
  what: 'b',
  when: 'c',
  why: 'b',
  where: 'b',
  timelineOrder: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'],
  /** Core evidence chain. CCTV counts once (either still 02 or 03). */
  requiredEvidence: ['ev-maint', 'ev-mail1', 'ev-mail2', 'ev-mail3', 'ev-acl-sarah2', 'ev-acl-sarah3', 'ev-sir'],
  cctvSupport: ['ev-cam2', 'ev-cam3'],
  /** Selections that point away from the facts (small deduction each). */
  misleadingEvidence: ['ev-adam-stmt', 'ev-acl-adam', 'ev-acl-omar', 'ev-omar-stmt'],
  reasoningConcepts: [
    { label: 'the cooling malfunction', labelAr: 'عطل التبريد', words: ['cool', 'temperature', 'maintenance', 'overheat', 'heat', 'تبريد', 'التبريد', 'حرارة', 'الحرارة', 'صيانة', 'الصيانة', 'تكييف'] },
    { label: 'Storage Room S-02', labelAr: 'غرفة التخزين S-02', words: ['s-02', 's02', 'backup storage', 'storage room', 'المخزن', 'مخزن', 'التخزين', 'الاحتياطي'] },
    { label: 'the email request and approval', labelAr: 'طلب الرسائل والموافقة عليه', words: ['email', 'omar confirm', 'approved', 'confirmed', 'request', 'available', 'رسالة', 'الرسالة', 'الرسائل', 'ايميل', 'إيميل', 'بريد', 'وافق', 'أكد', 'اكد', 'متاحة', 'طلبت', 'طلب'] },
    { label: 'the access-card records', labelAr: 'سجلات بطاقات الدخول', words: ['access', 'badge', 'card', 'log', 'دخول', 'الدخول', 'بطاقة', 'بطاقتها', 'سجل', 'السجل'] },
    { label: 'the missing inventory update / serial match', labelAr: 'عدم تحديث الجرد / تطابق الرقم التسلسلي', words: ['inventory', 'not recorded', 'not updated', 'serial', 'nx-2048', 'did not inform', "didn't inform", 'not inform', 'جرد', 'الجرد', 'لم تسجل', 'لم تُسجّل', 'لم يتم تحديث', 'التسلسلي', 'تسلسلي', 'لم تبلغ', 'لم تُبلغ'] },
  ],
  summary: [
    'Sarah Kamel moved NOVA-X from Development Room D-04 to Storage Room S-02 because the cooling system was malfunctioning.',
    'She contacted Omar to confirm that the backup storage room was available.',
    'After receiving confirmation, she accessed Development Room D-04 and then Storage Room S-02.',
    'She did not update the inventory record or inform the development team.',
    'The prototype was not stolen.',
    'The Storage Inspection Report confirms that the device with serial number NX-2048 was found in S-02.',
  ],
  summaryAr: [
    'نقلت سارة كامل النموذج NOVA-X من غرفة التطوير D‑04 إلى غرفة التخزين S‑02 بسبب عطل نظام التبريد.',
    'تواصلت مع عمر للتأكد من أن غرفة التخزين الاحتياطية متاحة.',
    'بعد حصولها على التأكيد، دخلت غرفة التطوير D‑04 ثم غرفة التخزين S‑02.',
    'لم تحدّث سجل الجرد ولم تُبلغ فريق التطوير.',
    'النموذج الأولي لم يُسرق.',
    'يؤكد تقرير فحص المخزن أن الجهاز ذا الرقم التسلسلي NX‑2048 وُجد في S‑02.',
  ],
  chainAr: [
    'تقرير الصيانة (MR‑014) يؤكد مشكلة التبريد.',
    'الرسالة 01 توثّق تنبيه التبريد (5:52 مساءً).',
    'الرسالة 02 تُظهر طلب سارة للتخزين المؤقت (6:03 مساءً).',
    'الرسالة 03 تؤكد موافقة عمر على استخدام S‑02 (6:11 مساءً).',
    'سجل الدخول يُظهر دخول سارة إلى D‑04 (6:18 مساءً) ثم S‑02 (6:29 مساءً).',
    'الكاميرات تدعم التحركات المسجّلة لكنها لا تحدد الغرض بشكل قاطع.',
    'تقرير فحص المخزن يؤكد أن النموذج نفسه (NX‑2048) وُجد في S‑02.',
  ],
  chain: [
    'Maintenance Report (MR-014) confirms the cooling problem.',
    'Email 01 documents the cooling alert (5:52 PM).',
    "Email 02 shows Sarah's request for temporary storage (6:03 PM).",
    'Email 03 confirms that Omar approved access to S-02 (6:11 PM).',
    'Access Log shows Sarah accessing D-04 (6:18 PM) and S-02 (6:29 PM).',
    'CCTV supports the recorded movements but does not conclusively identify the object.',
    'Storage Inspection Report confirms the exact prototype (NX-2048) was found in S-02.',
  ],
};
