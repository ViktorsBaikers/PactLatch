// Concept B's own wording, beside the shared copy: how to read the plate.
import type { Locale } from '../shared/fixture';

export const words: Record<Locale, { read: string }> = {
  en: { read: 'Two inks side by side: both sides hold the same value. One ink: one side holds it. A ripple: the two sides hold different values. Dotted: asked for, not granted.' },
  ru: { read: 'Две краски рядом: у обеих сторон одно значение. Одна краска: значение есть у одной стороны. Рябь: у сторон разные значения. Пунктир: запрошено, не выдано.' },
  lv: { read: 'Divas krāsas blakus: abām pusēm ir viena vērtība. Viena krāsa: vērtība ir vienai pusei. Viļņi: pusēm ir dažādas vērtības. Punktēts: prasīts, nav piešķirts.' },
};
