import 'server-only';

import { endConversationService } from '@/features/chat/service/end-conversation.service';
import { logUnansweredService } from '@/features/chat/service/log-unanswered.service';
import { makeOfferService } from '@/features/chat/service/make-offer.service';
import { proposeDealService } from '@/features/chat/service/propose-deal.service';
import { submitTradeService } from '@/features/chat/service/submit-trade.service';
import { type AgentToolOutput, type RunAgentToolServiceParams } from '@/features/chat/types/chat';
import {
  EndConversationInputSchema,
  LogUnansweredInputSchema,
  MakeOfferInputSchema,
  ProposeDealInputSchema,
  SubmitTradeInputSchema,
} from '@/features/chat/validations/agent-tools';
import { type ServiceResult } from '@/shared/types/common';

const INVALID_INPUT = { data: { error: 'INVALID_TOOL_INPUT' }, status: 400 };

/** Runs one tool call from the model, after checking its input in code. Unknown tools and bad inputs are errors the model sees. */
export async function runAgentToolService({ name, input, ...context }: RunAgentToolServiceParams): Promise<ServiceResult<AgentToolOutput>> {
  switch (name) {
    case 'make_offer': {
      const parsed = MakeOfferInputSchema.safeParse(input);
      return parsed.success ? makeOfferService({ ...context, input: parsed.data }) : INVALID_INPUT;
    }
    case 'propose_deal': {
      const parsed = ProposeDealInputSchema.safeParse(input);
      return parsed.success ? proposeDealService({ ...context, input: parsed.data }) : INVALID_INPUT;
    }
    case 'submit_trade': {
      const parsed = SubmitTradeInputSchema.safeParse(input);
      return parsed.success ? submitTradeService({ ...context, input: parsed.data }) : INVALID_INPUT;
    }
    case 'log_unanswered': {
      const parsed = LogUnansweredInputSchema.safeParse(input);
      return parsed.success ? logUnansweredService({ ...context, input: parsed.data }) : INVALID_INPUT;
    }
    case 'end_conversation': {
      const parsed = EndConversationInputSchema.safeParse(input);
      return parsed.success ? endConversationService({ ...context, input: parsed.data }) : INVALID_INPUT;
    }
    default:
      return { data: { error: 'UNKNOWN_TOOL' }, status: 400 };
  }
}
