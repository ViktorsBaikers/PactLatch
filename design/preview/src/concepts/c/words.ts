// Concept C's own wording, beside the shared copy.
import type { Locale } from '../shared/fixture';

export const words: Record<Locale, { access: string; motion: string; seal: string }> = {
  en: { access: 'Access for {site}', motion: 'Pause motion', seal: 'Each ring is drawn from one name. The lit rings are the names services know.' },
  ru: { access: 'Доступ для {site}', motion: 'Остановить движение', seal: 'Каждое кольцо построено из одного имени. Подсвечены имена, которые знают сервисы.' },
  lv: { access: 'Piekļuve: {site}', motion: 'Apturēt kustību', seal: 'Katrs gredzens ir zīmēts no viena vārda. Izceltie gredzeni ir vārdi, ko zina pakalpojumi.' },
};
