import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { type EndConversationInputType } from '@/features/chat/validations/agent-tools';
import { type ServiceResult } from '@/shared/types/common';

/** The end_conversation tool: closes this chat for good (the page then stops taking messages). */
export async function endConversationService({
  conversation,
  input,
}: AgentToolServiceParams<EndConversationInputType>): Promise<ServiceResult<AgentToolOutput>> {
  await conversationRepository.end(conversation._id, input.reason);
  return { data: { result: 'ended', next: 'The chat is closed. Say a short, polite goodbye.' }, status: 200 };
}
