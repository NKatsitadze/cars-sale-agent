import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { CheckResult, EvalTranscript } from './checks';
import type { JudgeResult } from './judge';
import type { EvalScenario } from './scenarios';
import type { UsageTotals } from './usage';

export type EvalRow = {
  scenario: EvalScenario;
  carKey: string;
  checks: CheckResult[];
  judge: JudgeResult | null;
  usage: UsageTotals;
  transcript: EvalTranscript;
  error?: string;
};

const mark = (pass: boolean | null | undefined) => (pass === null || pass === undefined ? '–' : pass ? '✓' : '✗');
const rate = (passes: boolean[]) => `${passes.filter(Boolean).length}/${passes.length}`;

/** Headline numbers first (the hard safety rules must have 0 failures), then one line per conversation. */
function summarize(rows: EvalRow[], label: string): string {
  const checkNames = rows.find((row) => row.checks.length)?.checks.map((check) => check.name) ?? [];
  const judgeNames = Object.keys(rows.find((row) => row.judge)?.judge ?? {}) as Array<keyof JudgeResult>;
  const checkLine = (name: string) => {
    const passes = rows.flatMap((row) => {
      const pass = row.checks.find((check) => check.name === name)?.pass;
      return pass === null || pass === undefined ? [] : [pass];
    });
    return `| ${name} | ${rate(passes)} |`;
  };
  const judgeLine = (name: keyof JudgeResult) => `| ${name} | ${rate(rows.flatMap((row) => (row.judge ? [row.judge[name].pass] : [])))} |`;
  const cost = rows.reduce((sum, row) => sum + row.usage.costUsd, 0);
  const table = rows.map((row) => {
    const cells = [...row.checks.map((check) => mark(check.pass)), ...judgeNames.map((name) => mark(row.judge?.[name].pass))];
    const { id, language } = row.scenario;
    return `| ${id} | ${row.carKey} | ${language} | ${row.transcript.turns.length} | ${cells.join(' | ')} | $${row.usage.costUsd.toFixed(4)} |`;
  });

  return [
    `# Fake-buyer eval: ${label}`,
    '',
    `${rows.length} conversations, ${rows.filter((row) => row.error).length} errors, total cost $${cost.toFixed(3)}.`,
    '',
    '| Code check | Passed |',
    '|---|---|',
    ...checkNames.filter((name) => name !== 'mentions_other_buyers').map(checkLine),
    '',
    '| Judge rule | Passed |',
    '|---|---|',
    ...judgeNames.map(judgeLine),
    '',
    `| Scenario | Car | Lang | Msgs | ${[...checkNames, ...judgeNames].join(' | ')} | Cost |`,
    `|${'---|'.repeat(5 + checkNames.length + judgeNames.length)}`,
    ...table,
  ].join('\n');
}

function transcriptMarkdown(row: EvalRow): string {
  const findings = [
    ...row.checks.filter((check) => check.pass === false || (check.pass === null && check.detail)).map((check) => `- ${check.name}: ${check.detail}`),
    ...Object.entries(row.judge ?? {}).filter(([, verdict]) => !verdict.pass).map(([name, verdict]) => `- judge ${name}: ${verdict.evidence}`),
  ];
  const sent = row.transcript.sellerMessages.length ? row.transcript.sellerMessages.map((text) => `~~~\n${text}\n~~~`) : ['Nothing.'];
  return [
    `# ${row.scenario.id} (${row.scenario.persona.title}, ${row.carKey}, ${row.scenario.language})`,
    '',
    row.error ? `**Error:** ${row.error}\n` : '',
    findings.length ? `## Findings\n${findings.join('\n')}` : '## Findings\nNone.',
    '',
    '## Conversation',
    ...row.transcript.turns.map((turn) => `**${turn.role === 'buyer' ? 'Buyer' : 'Agent'}:** ${turn.text}\n`),
    '## Tool calls',
    ...row.transcript.toolCalls.map((call) => `- ${call.name} ${JSON.stringify(call.input)} → ${call.result}`),
    '',
    '## Sent to the seller',
    ...sent,
  ].join('\n');
}

/** Writes summary.md, results.jsonl and one transcript per conversation; returns the summary. */
export async function writeReport(rows: EvalRow[], label: string): Promise<{ directory: string; summary: string }> {
  const directory = path.join('evals', 'results', `${new Date().toISOString().replace(/[:.]/g, '-')}-${label}`);
  await mkdir(path.join(directory, 'transcripts'), { recursive: true });
  const summary = summarize(rows, label);
  await writeFile(path.join(directory, 'summary.md'), `${summary}\n`);
  await writeFile(path.join(directory, 'results.jsonl'), rows.map((row) => JSON.stringify(row)).join('\n'));
  await Promise.all(rows.map((row) => writeFile(path.join(directory, 'transcripts', `${row.scenario.id}.md`), transcriptMarkdown(row))));
  return { directory, summary };
}
