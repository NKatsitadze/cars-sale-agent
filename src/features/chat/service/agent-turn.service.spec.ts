import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.hoisted(() => vi.fn());
vi.mock('@/shared/lib/anthropic', () => ({ anthropic: { get: () => ({ messages: { create } }) } }));
vi.mock('@/features/chat/repository/conversation', () => ({ conversationRepository: { append: vi.fn() } }));
vi.mock('@/features/chat/service/run-agent-tool.service', () => ({ runAgentToolService: vi.fn() }));

import { VERIFIED_NOTE, VERIFIED_NOTE_CONTEXT } from '@/features/chat/constants/chat';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { runAgentToolService } from '@/features/chat/service/run-agent-tool.service';
import { type StoredConversation } from '@/features/chat/types/chat';
import { type StoredListing } from '@/features/listings/types/listing';

import { agentTurnService } from './agent-turn.service';

const listing = { _id: new ObjectId() } as StoredListing;
const earlier = [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello!' }];
const conversation = { _id: new ObjectId(), factSheet: '<listing>Car: Toyota Prius 2015</listing>', messages: earlier } as StoredConversation;
const now = new Date('2026-12-22T10:00:00Z');
const text = (value: string) => ({ type: 'text', text: value });
const toolUse = (id: string, name: string, input: unknown) => ({ type: 'tool_use', id, name, input });
const reply = (stopReason: string, content: unknown[]) => ({ stop_reason: stopReason, content });
const turn = () => agentTurnService({ listing, conversation, text: 'Would you take 8000?', now, update: null });
const appended = () => vi.mocked(conversationRepository.append).mock.calls.map(([, messages, options]) => ({ messages, options }));
let sent: string[] = [];

describe('agentTurnService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sent = [];
    create.mockImplementation(async (request: unknown) => {
      sent.push(JSON.stringify(request));
      return reply('end_turn', [text('Ok')]);
    });
  });

  it("saves the buyer's message with a date note, then the reply, and sends the frozen fact sheet and the rules", async () => {
    create.mockImplementationOnce(async (request: unknown) => {
      sent.push(JSON.stringify(request));
      return reply('end_turn', [{ type: 'thinking', thinking: '', signature: 's' }, text('It holds at 10,000 USD.')]);
    });

    await expect(turn()).resolves.toEqual({ data: { replied: true }, status: 200 });

    const buyerTurn = { role: 'user', content: [text('(Message sent on Tuesday, 22 December 2026.)'), text('Would you take 8000?')] };
    expect(appended()).toEqual([
      { messages: [buyerTurn], options: { fromBuyer: true } },
      // Saved without the thinking block, so later rule or tool changes can't invalidate the stored history.
      { messages: [{ role: 'assistant', content: [text('It holds at 10,000 USD.')] }], options: { fromBuyer: false } },
    ]);
    const request = JSON.parse(sent[0] ?? '{}') as Record<string, unknown>;
    expect(request).toMatchObject({ model: 'claude-haiku-5-5', thinking: { type: 'adaptive' }, output_config: { effort: 'low' }, messages: [...earlier, buyerTurn] });
    expect(request.system).toEqual([expect.objectContaining({ text: expect.stringContaining('Never mention other buyers') }), {
      type: 'text', text: conversation.factSheet, cache_control: { type: 'ephemeral' },
    }]);
  });

  it('runs a tool, sends its result back, and saves both before the reply', async () => {
    create.mockImplementationOnce(async (request: unknown) => {
      sent.push(JSON.stringify(request));
      return reply('tool_use', [{ type: 'thinking', thinking: '', signature: 'keep' }, toolUse('t1', 'make_offer', { amount: 8000 })]);
    });
    vi.mocked(runAgentToolService).mockResolvedValue({ data: { result: 'price_holds', price: '10,000 USD' }, status: 200 });

    await turn();

    const call = vi.mocked(runAgentToolService).mock.lastCall?.[0];
    expect(call).toMatchObject({ listing, name: 'make_offer', input: { amount: 8000 } });
    // The tools read the buyer's own words, so they need the message this turn answers too.
    expect(call?.conversation.messages[2]).toMatchObject({ role: 'user', content: [{}, text('Would you take 8000?')] });
    const toolTurn = { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '{"result":"price_holds","price":"10,000 USD"}', is_error: false }] };
    expect(appended()[1]?.messages).toEqual([{ role: 'assistant', content: [toolUse('t1', 'make_offer', { amount: 8000 })] }, toolTurn]);
    expect(sent[1]).toContain('price_holds');
    expect(sent[1]).toContain('"signature":"keep"'); // inside the turn, the thinking block goes back with the tool result
    expect(appended()[2]?.messages).toEqual([{ role: 'assistant', content: [text('Ok')] }]);
  });

  it('adds a note for the model after the automatic "verified" message, so it keeps the buyer\'s language', async () => {
    await agentTurnService({ listing, conversation, text: VERIFIED_NOTE, now, update: null });

    const buyerTurn = appended()[0]?.messages[0] as { content: Array<{ text: string }> };
    expect(buyerTurn.content.map((block) => block.text)).toEqual([expect.stringContaining('Message sent on'), VERIFIED_NOTE, VERIFIED_NOTE_CONTEXT]);
  });

  it('answers from the new facts after the seller edited the car, with a note in the history saying what changed', async () => {
    const update = { factSheet: '<listing>Car: Toyota Prius 2016</listing>', note: '(Changed: the car name.)', flawsChanged: false };
    await agentTurnService({ listing, conversation, text: 'Which year?', now, update });

    const [buyerTurn] = appended();
    expect(buyerTurn?.options).toEqual({ fromBuyer: true, factSheet: update.factSheet });
    expect(buyerTurn?.messages[0]).toMatchObject({ content: [{}, text('Which year?'), text(update.note)] });
    expect(sent[0]).toContain('Toyota Prius 2016');
    expect(sent[0]).not.toContain('Toyota Prius 2015');
  });

  it.each(['propose_deal', 'submit_trade'])('sends nothing with %s in the turn where the flaws changed: the buyer has not seen them', async (name) => {
    create.mockImplementationOnce(async () => reply('tool_use', [toolUse('t1', name, {}), toolUse('t2', 'make_offer', { amount: 8000 })]));
    vi.mocked(runAgentToolService).mockResolvedValue({ data: { result: 'price_holds' }, status: 200 });
    await agentTurnService({ listing, conversation, text: 'Saturday 12:00', now, update: { factSheet: 'new', note: 'n', flawsChanged: true } });

    expect(vi.mocked(runAgentToolService).mock.calls.map(([call]) => call.name)).toEqual(['make_offer']);
    expect(JSON.stringify(appended()[1]?.messages)).toContain('flaws_changed');
  });

  it('marks a tool error as an error result', async () => {
    create.mockImplementationOnce(async () => reply('tool_use', [toolUse('t1', 'fly', {})]));
    vi.mocked(runAgentToolService).mockResolvedValue({ data: { error: 'UNKNOWN_TOOL' }, status: 400 });

    await turn();

    expect(appended()[1]?.messages[1]).toEqual({ role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '{"error":"UNKNOWN_TOOL"}', is_error: true }] });
  });

  it.each([
    { name: 'a refusal', response: reply('refusal', []) },
    { name: 'a reply cut off by the token cap', response: reply('max_tokens', [toolUse('t1', 'make_offer', {})]) },
    { name: 'a reply with no text', response: reply('end_turn', [{ type: 'thinking', thinking: '', signature: 's' }]) },
  ])('ends $name with the fixed reply and keeps the cut-off content out of the history', async ({ response }) => {
    create.mockResolvedValueOnce(response);

    await turn();

    expect(appended().at(-1)?.messages).toEqual([{ role: 'assistant', content: "Sorry, I couldn't answer that. Could you put it another way?" }]);
    expect(appended()).toHaveLength(2);
    expect(runAgentToolService).not.toHaveBeenCalled();
  });

  it('stops a model that keeps calling tools after four rounds', async () => {
    create.mockResolvedValue(reply('tool_use', [toolUse('t', 'log_unanswered', { question: 'q' })]));
    vi.mocked(runAgentToolService).mockResolvedValue({ data: { result: 'logged' }, status: 200 });

    await turn();

    expect(create).toHaveBeenCalledTimes(4);
    expect(appended().at(-1)?.messages).toEqual([{ role: 'assistant', content: expect.stringContaining('Sorry') }]);
  });
});
