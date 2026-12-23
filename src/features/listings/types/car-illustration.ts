/** The body shapes the car illustration can draw. */
export type CarCategory = 'sedan' | 'hatchback' | 'suv' | 'wagon' | 'minivan' | 'pickup' | 'coupe';

/** One side-view shape in a 240×100 box, facing right; both wheels sit on y = 76. */
export type CarShape = { body: string; glass: string; pillars: number[] };

/** Paint for the body and the darker outline that keeps light colours visible on light backgrounds. */
export type CarPaint = { fill: string; stroke: string };

/** Words (lowercase, in English, Georgian and Russian) that name one paint. */
export type CarPaintRule = { words: string[]; paint: CarPaint };
