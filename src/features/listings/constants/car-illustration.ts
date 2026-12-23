import { type CarCategory, type CarPaint, type CarPaintRule, type CarShape } from '@/features/listings/types/car-illustration';

/** Wheel centres (x) in the 240×100 box; the arches in every body path are cut around these. */
export const WHEEL_X = [58, 180] as const;
export const WHEEL_Y = 76;

/** Shared lower half of every body: the sills and both wheel arches. */
const SILLS = 'V70 Q224 76 218 76 H198 A18 18 0 0 0 162 76 H76 A18 18 0 0 0 40 76 H24';

export const CAR_SHAPES: Record<CarCategory, CarShape> = {
  sedan: {
    body: `M18 70 V60 Q18 52 28 50 L64 46 Q80 30 98 28 H148 Q162 29 176 45 L206 50 Q222 53 224 62 ${SILLS} Q18 76 18 70 Z`,
    glass: 'M72 46 Q86 34 100 32 H146 Q157 33 168 46 Z',
    pillars: [120],
  },
  hatchback: {
    body: `M22 70 V50 Q22 42 30 36 L44 30 Q52 27 62 27 H140 Q154 28 168 44 L202 50 Q220 53 224 62 ${SILLS} Q22 76 22 70 Z`,
    glass: 'M36 44 L46 34 Q52 31 62 31 H138 Q150 32 160 45 Z',
    pillars: [104],
  },
  suv: {
    body: `M18 70 V44 Q18 36 26 34 L40 24 Q46 20 56 20 H146 Q158 21 170 36 L204 42 Q222 46 224 56 ${SILLS} Q18 76 18 70 Z`,
    glass: 'M30 38 L44 27 Q49 24 56 24 H144 Q154 25 163 38 Z',
    pillars: [80, 120],
  },
  wagon: {
    body: `M18 70 V48 Q18 40 26 36 L34 30 Q40 27 50 27 H148 Q162 28 176 45 L206 50 Q222 53 224 62 ${SILLS} Q18 76 18 70 Z`,
    glass: 'M30 44 L38 34 Q43 31 50 31 H146 Q157 32 168 46 Z',
    pillars: [80, 122],
  },
  minivan: {
    body: `M18 70 V36 Q18 26 28 22 Q36 19 48 19 H150 Q164 20 178 40 L208 48 Q222 52 224 60 ${SILLS} Q18 76 18 70 Z`,
    glass: 'M26 40 V32 Q26 25 36 24 H148 Q158 25 168 41 Z',
    pillars: [70, 118],
  },
  pickup: {
    body: `M16 70 V50 H100 V40 Q102 26 114 24 H146 Q160 25 172 42 L206 48 Q222 51 224 60 ${SILLS} Q16 76 16 70 Z`,
    glass: 'M108 42 Q110 29 118 28 H144 Q154 29 163 43 Z',
    pillars: [],
  },
  coupe: {
    body: `M18 70 V62 Q18 55 28 53 L60 49 Q84 30 108 29 H140 Q160 31 178 47 L208 51 Q222 54 224 62 ${SILLS} Q18 76 18 70 Z`,
    glass: 'M70 49 Q90 34 108 33 H138 Q154 35 168 48 Z',
    pillars: [128],
  },
};

/** Free-text body names (any language the draft or seller used) → shape. First match wins, so wagon ("Avant") is checked before van; sedan otherwise. */
export const CAR_CATEGORY_WORDS: Array<[CarCategory, string[]]> = [
  ['pickup', ['pickup', 'pick-up', 'truck', 'пикап', 'პიკაპ']],
  ['wagon', ['wagon', 'estate', 'touring', 'avant', 'variant', 'универсал', 'უნივერსალ']],
  ['minivan', ['minivan', 'mpv', 'van', 'минивэн', 'минивен', 'მინივენ']],
  ['suv', ['suv', 'crossover', 'jeep', '4x4', 'внедорож', 'кроссовер', 'джип', 'ჯიპ', 'კროსოვერ']],
  ['hatchback', ['hatch', 'хэтчбек', 'хетчбек', 'ჰეჩბეკ', 'ჰეტჩბეკ']],
  ['coupe', ['coupe', 'coupé', 'cabrio', 'convertible', 'roadster', 'купе', 'кабриолет', 'კუპე']],
  ['sedan', ['sedan', 'saloon', 'седан', 'სედან']],
];

/** Colour words → paint. Silver is checked before grey, because "серебр" starts with "сер". */
export const CAR_PAINT_RULES: CarPaintRule[] = [
  { words: ['white', 'pearl', 'თეთრ', 'бел'], paint: { fill: '#F8FAFC', stroke: '#94A3B8' } },
  { words: ['black', 'შავ', 'черн', 'чёрн'], paint: { fill: '#1F2937', stroke: '#0F172A' } },
  { words: ['silver', 'ვერცხლ', 'серебр'], paint: { fill: '#CBD5E1', stroke: '#64748B' } },
  { words: ['grey', 'gray', 'graphite', 'ნაცრისფ', 'რუხ', 'сер', 'графит'], paint: { fill: '#94A3B8', stroke: '#475569' } },
  { words: ['red', 'burgundy', 'წითელ', 'ბორდო', 'красн', 'бордов'], paint: { fill: '#DC2626', stroke: '#991B1B' } },
  { words: ['blue', 'navy', 'ლურჯ', 'ცისფ', 'син', 'голуб'], paint: { fill: '#2563EB', stroke: '#1E3A8A' } },
  { words: ['green', 'მწვან', 'зелен', 'зелён'], paint: { fill: '#16A34A', stroke: '#14532D' } },
  { words: ['yellow', 'ყვითელ', 'желт', 'жёлт'], paint: { fill: '#FACC15', stroke: '#A16207' } },
  { words: ['orange', 'ნარინჯ', 'оранж'], paint: { fill: '#F97316', stroke: '#9A3412' } },
  { words: ['beige', 'ბეჟ', 'беж'], paint: { fill: '#E7D8B8', stroke: '#A08A5C' } },
  { words: ['brown', 'ყავისფ', 'коричн'], paint: { fill: '#8B5E3C', stroke: '#5B3A22' } },
  { words: ['gold', 'ოქრო', 'золот'], paint: { fill: '#D4A017', stroke: '#8A6A0C' } },
  { words: ['purple', 'violet', 'იისფ', 'фиолет'], paint: { fill: '#7C3AED', stroke: '#4C1D95' } },
];

/** No colour given, or one we don't know: the app's own mint green. */
export const DEFAULT_CAR_PAINT: CarPaint = { fill: '#6EE7B7', stroke: '#047857' };
