// Isi Ritual Studio (D-105). Petunjuk langkah = cara pakai di label (story/data.ts, satu sumber). Tanpa klaim hasil (D-031).
import { FORMULAS, type FormulaId } from '../story/data';

export type Time = 'am' | 'pm';
export type Skin = 'dry' | 'combination' | 'oily' | 'sensitive';
export interface Step { name: string; kind: string; id: FormulaId; chapter: string; how: string; /** hanya ritual malam */ pm?: boolean }

const how = (id: FormulaId) => FORMULAS.find(f => f.id === id)!.how;
export const STEPS: Step[] = [
  { name: 'Cleanse', kind: 'Gel', id: 'cleanser', chapter: 'cleanse', how: how('cleanser') },
  { name: 'Prep', kind: 'Essence', id: 'toner', chapter: 'prep', how: how('toner') },
  { name: 'Treat', kind: 'Serum', id: 'serum', chapter: 'treat', how: how('serum'), pm: true },
  { name: 'Moisturize', kind: 'Cream', id: 'moisturizer', chapter: 'moisturize', how: how('moisturizer') },
];
/** label langkah yang tidak termasuk ritual pagi */
export const EVENING = 'Night only';
export const TIMES: Record<Time, { name: string; count: string }> = { am: { name: 'Morning', count: 'Three steps' }, pm: { name: 'Night', count: 'Four steps' } };
/** satu kalimat per jenis kulit: cara memakai, bukan hasil */
export const SKINS: Record<Skin, { name: string; tip: string }> = {
  dry: { name: 'Dry', tip: 'Take your time pressing each layer in.' },
  combination: { name: 'Combination', tip: 'Spread one even layer over the whole face.' },
  oily: { name: 'Oily', tip: 'Keep each layer light.' },
  sensitive: { name: 'Sensitive', tip: 'Try a small area first.' },
};
export const TEXT = {
  label: 'Ritual Studio', lead: 'Choose the time of day and your skin type. Tap a step to see it, then drag the line to compare.',
  start: 'Tap a step, or play the whole ritual.', bare: 'Bare skin',
  note: 'Illustrative portraits made with AI. Not product results.',
  play: 'Play the ritual', stop: 'Stop', add: 'Add this ritual',
};
export const stepsOf = (t: Time) => STEPS.map((_, i) => i).filter(i => t === 'pm' || !STEPS[i].pm);
