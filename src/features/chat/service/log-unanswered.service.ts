import 'server-only';

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { mentionsMoney } from '@/features/chat/utils/mentions-money';
import { type LogUnansweredInputType } from '@/features/chat/validations/agent-tools';
import { type ServiceResult } from '@/shared/types/common';

/** The log_unanswered tool: the seller sees what buyers asked that the listing didn't answer. Nobody is contacted. */
export async function logUnansweredService({ listing, input }: AgentToolServiceParams<LogUnansweredInputType>): Promise<ServiceResult<AgentToolOutput>> {
  if (mentionsMoney(input.question)) {
    const next = 'Nothing was saved: an amount of money is not a question for the seller. If the buyer would pay it, call make_offer.';
    return { data: { result: 'not_logged', next }, status: 200 };
  }
  await unansweredQuestionRepository.add(listing._id, input.question);
  return { data: { result: 'logged', next: "Tell the buyer the seller didn't include that, and they can check it at the viewing." }, status: 200 };
}
