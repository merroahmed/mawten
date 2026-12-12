// Replaces server/src/ai.js in the static build. An AI key in a public page could be copied by anyone,
// so the companions answer with a short note instead of calling an AI service.
export function systemPrompt() {
  return '';
}

export async function* streamReply({ lang }: { lang: string }) {
  yield {
    text:
      lang === 'en'
        ? "I can't chat in this version of MAWTEN: talking with companions needs the MAWTEN server. Everything else works here, so let's keep learning!"
        : 'مش هقدر أتكلم معاك في النسخة دي من موطن: الكلام مع الشخصيات محتاج سيرفر موطن. بس كل حاجة تانية شغالة هنا، يلا نكمّل تعلّم!',
  };
}

export function classifyError() {
  return 'ai_unreachable';
}
