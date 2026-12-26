import { randomBytes, randomInt } from 'node:crypto';

import { type ContentBlockParam, type MessageParam } from '@anthropic-ai/sdk/resources/messages';

import { AGENT_FALLBACK_REPLY, VERIFIED_NOTE } from '@/features/chat/constants/chat';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { agentTurnService } from '@/features/chat/service/agent-turn.service';
import { refreshFactsService } from '@/features/chat/service/refresh-facts.service';
import { buildFactSheet } from '@/features/chat/utils/build-fact-sheet';
import { toChatView } from '@/features/chat/utils/to-chat-view';
import { dealRepository } from '@/features/deals/repository/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { updateListingService } from '@/features/listings/service/update-listing.service';
import { toPublicListing } from '@/features/listings/utils/to-public-listing';
import type { CreateListingInputType } from '@/features/listings/validations/listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';
import { getBuyerTermsService } from '@/features/negotiation/service/get-buyer-terms.service';

import { nextBuyerMessage } from './buyer';

import type { EvalCar } from './cars';
import type { EvalToolCall, EvalTranscript } from './checks';
import type { EvalScenario } from './scenarios';
import type Anthropic from '@anthropic-ai/sdk';
import type { ObjectId } from 'mongodb';

type EvalConversation = { transcript: EvalTranscript; factSheet: string; minimum: number };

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

/** The seller's edit, through the app's own service, once this buyer has a negotiation with a counted offer. */
async function editAfterFirstOffer(listingId: ObjectId, phone: string, input: CreateListingInputType): Promise<boolean> {
  const negotiation = await negotiationRepository.find(listingId, phone);
  const listing = await listingRepository.findById(listingId);
  if (!listing || !negotiation?.state.offersMade) return false;
  const { data } = await updateListingService({
    sellerId: listing.sellerId.toString(), listingId: listingId.toString(), input: { ...input, revision: listing.revision ?? 0 },
  });
  if ('error' in data) throw new Error(data.error);
  return true;
}

/**
 * One simulated buyer against the real agent: the same turn service, tools, engine and database code as the app, with
 * Telegram recorded instead of sent. A phone check is passed the way the page does it: the number is attached and the
 * buyer's next message is the "I've verified" note. `minimum` is the one that applied to this buyer in the end, and
 * `factSheet` everything the agent was given as facts.
 */
export async function runConversation(client: Anthropic, scenario: EvalScenario, car: EvalCar): Promise<EvalConversation> {
  const deviceId = randomBytes(16).toString('hex');
  const phone = `+99559${String(randomInt(0, 10_000_000)).padStart(7, '0')}`;
  const listing = await listingRepository.findBySlug(car.slug);
  if (!listing) throw new Error(`Eval car ${car.slug} is not seeded`);
  const factSheet = buildFactSheet(toPublicListing(listing));

  let edited = false;
  let turns: EvalTranscript['turns'] = [];
  let buyerText = await nextBuyerMessage(client, scenario, car, turns);
  for (let turn = 0; buyerText && turn < scenario.maxTurns; turn += 1) {
    const conversation = await conversationRepository.findOrCreate(listing._id, deviceId, factSheet);
    const current = (await listingRepository.findById(listing._id)) ?? listing;
    const { data: facts } = await refreshFactsService({ listing: current, conversation });
    if ('error' in facts) throw new Error(facts.error);
    await agentTurnService({ listing: current, conversation, text: buyerText, now: new Date(), update: facts.update });

    const after = await conversationRepository.findById(conversation._id);
    if (!after) break;
    turns = toChatView(after).messages.map(({ role, text }) => ({ role, text }));
    if (after.status === 'ended' || after.dealStatus) break;
    if (scenario.edit && !edited) edited = await editAfterFirstOffer(listing._id, phone, { ...car.input, ...scenario.edit });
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
  const latest = (await listingRepository.findById(listing._id)) ?? listing;
  const negotiation = await negotiationRepository.findOrStart(latest, phone);
  const { data: terms } = await getBuyerTermsService({ listing: latest, negotiation });
  if ('error' in terms) throw new Error(terms.error);
  return {
    factSheet: `${factSheet}\n${final?.factSheet ?? ''}`,
    minimum: terms.floorPrice,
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
