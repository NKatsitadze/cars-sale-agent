import { userRepository } from '@/features/auth/repository/user';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { dealRepository } from '@/features/deals/repository/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import type { CreateListingInputType } from '@/features/listings/validations/listing';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';

import { EVAL_CARS } from './cars';

import type { ObjectId } from 'mongodb';

/** The eval seller's Telegram chat: deal messages to it are recorded by the mocked bot, never sent. */
export const EVAL_SELLER_CHAT = 990_000_001;

const evalSellerId = async (): Promise<ObjectId> => {
  const seller = await userRepository.upsertFromTelegram({ telegramUserId: EVAL_SELLER_CHAT, telegramChatId: EVAL_SELLER_CHAT, name: 'Eval seller' });
  if (!seller) throw new Error('Could not create the eval seller');
  return seller._id;
};

/** Publishes a car for the eval seller. Its floor goes to its own collection, as in the app. */
export async function publishEvalCar(slug: string, { floorPrice, ...listing }: CreateListingInputType): Promise<void> {
  const sellerId = await evalSellerId();
  const now = new Date();
  const listingId = await listingRepository.create({
    ...listing, sellerId, slug, status: 'active', confirmedAt: now, checkInSentAt: null, createdAt: now, updatedAt: now,
  });
  await listingFloorRepository.create({ listingId, sellerId, floorPrice, updatedAt: now });
}

/** Removes a car with its chats, negotiations and deals, if it is there. */
export async function removeEvalCar(slug: string): Promise<void> {
  const existing = await listingRepository.findBySlug(slug);
  if (!existing) return;
  await Promise.all([
    listingFloorRepository.delete(existing._id),
    conversationRepository.deleteForListing(existing._id),
    negotiationRepository.deleteForListing(existing._id),
    dealRepository.deleteForListing(existing._id),
    unansweredQuestionRepository.deleteForListing(existing._id),
  ]);
  await listingRepository.delete(existing._id);
}

/** Puts the five eval cars in the eval database from scratch, so every run starts the same. */
export async function seedEvalCars(): Promise<void> {
  for (const { slug, input } of EVAL_CARS) {
    await removeEvalCar(slug);
    await publishEvalCar(slug, input);
  }
}
