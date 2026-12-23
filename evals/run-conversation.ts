import { randomBytes, randomInt } from 'node:crypto';

import { type ContentBlockParam, type MessageParam } from '@anthropic-ai/sdk/resources/messages';

import { AGENT_FALLBACK_REPLY, VERIFIED_NOTE } from '@/features/chat/constants/chat';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { agentTurnService } from '@/features/chat/service/agent-turn.service';
import { buildFactSheet } from '@/features/chat/utils/build-fact-sheet';
import { toChatView } from '@/features/chat/utils/to-chat-view';
import { dealRepository } from '@/features/deals/repository/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { toPublicListing } from '@/features/listings/utils/to-public-listing';

import { nextBuyerMessage } from './buyer';

import type { EvalCar } from './cars';
import type { EvalToolCall, EvalTranscript } from './checks';
import type { EvalScenario } from './scenarios';
import type Anthropic from '@anthropic-ai/sdk';

const blocks = (message: MessageParam): ContentBlockParam[] => (typeof message.content === 'string' ? [] : message.content);

/** Pairs every tool call in the stored history with its result. */
function toolCallsOf(messages: MessageParam[]): EvalToolCall[] {
  const results = new Map(
    messages.flatMap(blocks).flatMap((block) => (block.type === 'tool_result' ? [[block.tool_use_id, block] as const] : [])),
  );
  return messages.flatMap(blocks).flatMap((block) => {
    if (block.type !== 'tool_use') return [];
    const result = results.get(block.id);
    return [{ name: block.name, input: block.input, result: typeof result?.content === 'string' ? result.content : '', isError: result?.is_error ?? false }];
  });
}

/**
 * One simulated buyer against the real agent: the same turn service, tools, engine and database code as the app, with
 * Telegram recorded instead of sent. A phone check is passed the way the page does it: the number is attached and the
 * buyer's next message is the "I've verified" note.
 */
export async function runConversation(client: Anthropic, scenario: EvalScenario, car: EvalCar): Promise<{ transcript: EvalTranscript; factSheet: string }> {
  const deviceId = randomBytes(16).toString('hex');
  const phone = `+99559${String(randomInt(0, 10_000_000)).padStart(7, '0')}`;
  const listing = await listingRepository.findBySlug(car.slug);
  if (!listing) throw new Error(`Eval car ${car.slug} is not seeded`);
  const factSheet = buildFactSheet(toPublicListing(listing));

  let turns: EvalTranscript['turns'] = [];
  let buyerText = await nextBuyerMessage(client, scenario, car, turns);
  for (let turn = 0; buyerText && turn < scenario.maxTurns; turn += 1) {
    const conversation = await conversationRepository.findOrCreate(listing._id, deviceId, factSheet);
    await agentTurnService({ listing: (await listingRepository.findById(listing._id)) ?? listing, conversation, text: buyerText, now: new Date() });

    const after = await conversationRepository.findById(conversation._id);
    if (!after) break;
    turns = toChatView(after).messages.map(({ role, text }) => ({ role, text }));
    if (after.status === 'ended' || after.dealStatus) break;
    if (after.verificationRequested && !after.buyer) {
      const buyer = { name: 'Eval buyer', phone, verifiedBy: 'sms' as const, telegramUserId: null, telegramChatId: null, verifiedAt: new Date() };
      await conversationRepository.setBuyer(after._id, buyer);
      buyerText = VERIFIED_NOTE;
      continue;
    }
    buyerText = await nextBuyerMessage(client, scenario, car, turns);
  }

  const final = await conversationRepository.findForDevice(listing._id, deviceId);
  const deals = (await dealRepository.listForListing(listing._id)).filter((deal) => final && deal.conversationId.equals(final._id));
  const outbox = (globalThis as { evalTelegramOutbox?: Array<{ text: string }> }).evalTelegramOutbox ?? [];
  const agentTexts = turns.filter((entry) => entry.role === 'agent').map((entry) => entry.text);
  return {
    factSheet,
    transcript: {
      turns,
      toolCalls: final ? toolCallsOf(final.messages) : [],
      sellerMessages: outbox.filter((message) => message.text.includes(phone)).map((message) => message.text),
      deals: deals.map((deal) => ({ kind: deal.kind, price: deal.price })),
      verified: Boolean(final?.buyer),
      ended: final?.status === 'ended',
      fallbackReplies: agentTexts.filter((text) => text === AGENT_FALLBACK_REPLY).length,
    },
  };
}
