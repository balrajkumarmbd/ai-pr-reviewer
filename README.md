# ai-pr-reviewer

Catch those AI mistakes before they make it to production! `ai-pr-reviewer` scans a git diff using OpenAI to identify hallucinated dependencies and logic gaps common in AI-generated code.

## Usage

```bash
node bin/index.js -f path/to/your/changes.diff
```

Requires `OPENAI_API_KEY` in the environment.
