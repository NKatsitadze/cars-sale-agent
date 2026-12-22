import 'server-only';

import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { type AgentToolOutput, type AgentToolServiceParams } from '@/features/chat/types/chat';
import { type LogUnansweredInputType } from '@/features/chat/validations/agent-tools';
import { type ServiceResult } from '@/shared/types/common';

/** The log_unanswered tool: the seller sees what buyers asked that the listing didn't answer. Nobody is contacted. */
export async function logUnansweredService({ listing, input }: AgentToolServiceParams<LogUnansweredInputType>): Promise<ServiceResult<AgentToolOutput>> {
  await unansweredQuestionRepository.add(listing._id, input.question);
  return { data: { result: 'logged', next: "Tell the buyer the seller didn't include that, and they can check it at the viewing." }, status: 200 };
}
