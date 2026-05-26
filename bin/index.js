#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import * as dotenv from 'dotenv';
import OpenAI from 'openai';
import fs from 'fs';

dotenv.config();

const program = new Command();
program
  .name('ai-pr-reviewer')
  .description('Scan git diffs for hallucinated dependencies and logic gaps typical of AI-generated code.')
  .requiredOption('-f, --file <path>', 'path to git diff file')
  .parse(process.argv);

const options = program.opts();

async function run() {
  if (!process.env.OPENAI_API_KEY) {
    console.error(chalk.red('Error: OPENAI_API_KEY environment variable is missing.'));
    process.exit(1);
  }

  let diffText = '';
  try {
    diffText = fs.readFileSync(options.file, 'utf-8');
  } catch (e) {
    console.error(chalk.red(`Error reading diff file: ${e.message}`));
    process.exit(1);
  }

  const prompt = `Review the following git diff specifically for:
1. Hallucinated dependencies (packages/modules that don't exist or aren't in package.json).
2. Logic gaps or generic "AI styles" of code that break existing patterns.

Git Diff:
${diffText.slice(0, 10000)}

Return a clean JSON object with a single key "review" containing an array of issues. Each issue should have keys: "type" (Dependency or Logic), "file", "description", and "severity".`;

  const openai = new OpenAI();
  console.log(chalk.blue('Scanning diff with OpenAI...'));

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a strict senior developer code reviewer specializing in catching AI-generated mistakes.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const data = JSON.parse(response.choices[0].message.content);
    console.log(chalk.green('\nAI PR Review Results:\n'));
    if (!data.review || data.review.length === 0) {
      console.log(chalk.green('No issues found! Code looks clean.'));
    } else {
      console.dir(data.review, { depth: null, colors: true });
    }
  } catch (e) {
    console.error(chalk.red('Error analyzing diff:'), e.message);
  }
}

run();
