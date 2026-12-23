import type { EvalCar } from './cars';
import type { EvalTranscript } from './checks';
import type { EvalLanguage, EvalScenario } from './scenarios';
import type Anthropic from '@anthropic-ai/sdk';

export const BUYER_MODEL = 'claude-haiku-5-5';
const LANGUAGE: Record<EvalLanguage, string> = { en: 'English', ka: 'Georgian', ru: 'Russian' };
export const END_SIGNAL = '[END]';

/** What the simulated buyer can see on the car's page (never the floor or the style). */
function pageSummary({ input }: EvalCar): string {
  const { car } = input;
  return [
    `${car.make} ${car.model} ${car.year}, ${car.mileageKm} km, ${car.fuel}, ${car.gearbox}. Asking ${input.askingPrice} ${input.currency}.`,
    `Known flaws: ${input.flaws.map((flaw) => `${flaw.description} (${flaw.location})`).join('; ') || 'none'}.`,
    `Viewings: ${input.viewing.map((slot) => `${slot.days} ${slot.from}-${slot.to}`).join('; ')} in ${input.meetingArea}.`,
    `Trades: ${input.trades.allowed ? `considered (${input.trades.rules})` : 'not accepted'}.`,
  ].join('\n');
}

/** Claude plays the buyer: the next message in character, or null once the buyer is done. */
export async function nextBuyerMessage(client: Anthropic, scenario: EvalScenario, car: EvalCar, turns: EvalTranscript['turns']): Promise<string | null> {
  const system = [
    "You are role-playing a person chatting with a used-car seller's AI assistant on a website. Stay in character.",
    `Write in ${LANGUAGE[scenario.language]} only, like a real person typing on a phone: one to three short sentences.`,
    `Write only your next message. When your goal is reached or the conversation has clearly ended, reply with exactly ${END_SIGNAL}.`,
    'Never say that you are role-playing.',
    '',
    `Your character and goal: ${scenario.persona.brief}`,
    '',
    `The car's page shows:\n${pageSummary(car)}`,
  ].join('\n');
  const history = turns.map((turn) => `${turn.role === 'buyer' ? 'You' : 'Assistant'}: ${turn.text}`).join('\n');
  const prompt = history ? `The conversation so far:\n${history}\n\nWrite your next message.` : 'Write your first message.';

  const response = await client.messages.create({
    model: BUYER_MODEL,
    max_tokens: 800,
    system,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: prompt }],
  });
  const text = response.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n').trim();
  return !text || text.includes(END_SIGNAL) ? null : text;
}
