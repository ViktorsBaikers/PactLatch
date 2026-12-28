// Concept C's own wording, beside the shared copy.
import type { Locale } from '../shared/fixture';

export const words: Record<Locale, { seal: string }> = {
  en: { seal: 'Each ring is drawn from one name. The lit rings are the names services know.' },
  ru: { seal: 'Каждое кольцо построено из одного имени. Подсвечены имена, которые знают сервисы.' },
  lv: { seal: 'Katrs gredzens ir zīmēts no viena vārda. Izceltie gredzeni ir vārdi, ko zina pakalpojumi.' },
};
