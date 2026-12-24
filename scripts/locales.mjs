import { readFileSync } from 'node:fs';
export const languages = {
  pl: 'Polski',
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  no: 'Norsk',
  hu: 'Magyar',
};
export const codes = Object.keys(languages);
const unchanged = new Set([
  'Cognify',
  'Andrzej',
  'TaskPilot',
  'SocialBoost',
  'Cognify Sp. z o.o.',
  '© Cognify Sp. z o.o.',
  'ul. Chłodna 51, 00-867 Warszawa',
  'kontakt@cognify.pl',
  'kontakt@cognify.pl ↗',
  'Claude · OpenAI GPT · Gemini · Mistral · Llama',
  'Qdrant · Pinecone · Weaviate',
  'LangChain · LlamaIndex · Hugging Face · PyTorch · Ray · Kubernetes',
]);
export const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
export function translator(code) {
  const dictionary =
    code === 'pl' ? null : JSON.parse(readFileSync('src/locales/' + code + '/text.json', 'utf8'));
  function translate(value) {
    const key = value.trim().replace(/\s+/g, ' ');
    if (!dictionary || !/\p{L}/u.test(key) || key.includes('{{') || unchanged.has(key))
      return value;
    if (!Object.hasOwn(dictionary, key)) throw Error('Brak tłumaczenia ' + code + ' — ' + key);
    return value.replace(value.trim(), () =>
      escape(dictionary[key]).replace(/&amp;(amp|nbsp|#x27);/g, '&$1;'),
    );
  }
  // Fragmenty źródłowe to statyczny HTML. Zachowujemy białe znaki wokół znaczników inline.
  function html(source) {
    return source
      .replace(/>([^<>]+)</g, (_, text) => '>' + translate(text) + '<')
      .replace(
        /(aria-label|placeholder|data-interest|data-request)="([^"]+)"/g,
        (_, attr, text) => attr + '="' + translate(text) + '"',
      );
  }
  return { translate, html };
}
