import 'server-only';

import { type ContentBlock, type MessageParam, type TextBlockParam, type ToolResultBlockParam } from '@anthropic-ai/sdk/resources/messages';

import { AGENT_RULES } from '@/features/chat/constants/agent-prompt';
import { AGENT_TOOLS } from '@/features/chat/constants/agent-tools';
import {
  AGENT_FALLBACK_REPLY,
  CHAT_MAX_TOKENS,
  CHAT_MODEL,
  CHAT_TIME_ZONE,
  FLAW_ACCEPTING_TOOLS,
  FLAWS_CHANGE_NOTE,
  MAX_AGENT_ROUNDS,
  VERIFIED_NOTE,
  VERIFIED_NOTE_CONTEXT,
} from '@/features/chat/constants/chat';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { runAgentToolService } from '@/features/chat/service/run-agent-tool.service';
import { type AgentTurnServiceParams } from '@/features/chat/types/chat';
import { anthropic } from '@/shared/lib/anthropic';
import { type ServiceResult } from '@/shared/types/common';

/**
 * What gets saved: the reply without its thinking blocks. They are only needed inside the turn's own tool loop, and a
 * saved one would be refused (Haiku 5.5's history check) once the rules or tools change, breaking every older chat.
 */
const withoutThinking = (content: ContentBlock[]): MessageParam => ({
  role: 'assistant',
  content: content.filter((block) => block.type !== 'thinking' && block.type !== 'redacted_thinking'),
});

const sentOn = (now: Date) =>
  `(Message sent on ${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: CHAT_TIME_ZONE })}.)`;

/**
 * One buyer message and the agent's answer: a manual tool loop, so each tool sees this chat and its side effects
 * (offer counted, deal sent) are saved round by round. The saved history is append-only; an edit of the car arrives as `update`;
 * if it changed the flaws, nothing is sent to the seller this turn, because the buyer hasn't seen them yet. A turn that can't finish
 * (a refusal, the token or round cap) ends with a fixed reply, so the chat stays usable.
 */
export async function agentTurnService({ listing, conversation, text, now, update }: AgentTurnServiceParams): Promise<ServiceResult<{ replied: true }>> {
  const done = { data: { replied: true as const }, status: 200 };
  const append = (messages: MessageParam[]) => conversationRepository.append(conversation._id, messages, { fromBuyer: false });

  const notes = [...(text === VERIFIED_NOTE ? [VERIFIED_NOTE_CONTEXT] : []), ...(update ? [update.note] : [])];
  const content = [sentOn(now), text, ...notes].map((block) => ({ type: 'text' as const, text: block }));
  const buyerTurn: MessageParam = { role: 'user', content };
  await conversationRepository.append(conversation._id, [buyerTurn], { fromBuyer: true, factSheet: update?.factSheet });

  const history: MessageParam[] = [...conversation.messages, buyerTurn];
  const system: TextBlockParam[] = [
    { type: 'text', text: AGENT_RULES },
    { type: 'text', text: update?.factSheet ?? conversation.factSheet, cache_control: { type: 'ephemeral' } },
  ];

  for (let round = 0; round < MAX_AGENT_ROUNDS; round += 1) {
    const response = await anthropic.get().messages.create({
      model: CHAT_MODEL,
      max_tokens: CHAT_MAX_TOKENS,
      system,
      tools: AGENT_TOOLS,
      messages: history,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'low' },
    });
    const assistant: MessageParam = { role: 'assistant', content: response.content };
    const toolUses = response.content.filter((block) => block.type === 'tool_use');

    if (response.stop_reason === 'end_turn' && toolUses.length === 0) {
      const hasText = response.content.some((block) => block.type === 'text' && block.text.trim());
      if (!hasText) break;
      await append([withoutThinking(response.content)]);
      return done;
    }
    if (response.stop_reason !== 'tool_use') break;

    const results: ToolResultBlockParam[] = [];
    for (const toolUse of toolUses) {
      const { data } = update?.flawsChanged && FLAW_ACCEPTING_TOOLS.includes(toolUse.name)
        ? { data: { result: 'flaws_changed', next: `Nothing was sent. ${FLAWS_CHANGE_NOTE}` } }
        : await runAgentToolService({ listing, conversation: { ...conversation, messages: history }, name: toolUse.name, input: toolUse.input });
      results.push({ type: 'tool_result', tool_use_id: toolUse.id, content: JSON.stringify(data), is_error: 'error' in data });
    }
    const toolTurn: MessageParam = { role: 'user', content: results };
    await append([withoutThinking(response.content), toolTurn]);
    history.push(assistant, toolTurn);
  }

  await append([{ role: 'assistant', content: AGENT_FALLBACK_REPLY }]);
  return done;
}
