# Contributing to Synapse

[Report a correction or suggest a connection](https://github.com/Eleonore12/synapse/issues/new). Include a direct link to the concept, the relevant podcast episode, and a timestamp where available. Explain what you would change and why. For a scientific claim, include the study or review and describe its population and outcome.

## Editorial review

- Identify what the speaker said, what the research measured, and what remains uncertain.
- Distinguish shared topics, proposed mechanisms, associations and causal findings.
- Write original summaries in English and French. Keep episode identifiers stable so existing links and collections continue to work.
- Avoid personal medical details and copyrighted transcripts. Do not include private keys, credentials or other sensitive information in issues.

## Test a change

Run `node tests/check.cjs` with Node.js 20 or later. Serve the repository with `python3 -m http.server 8000` and open http://localhost:8000.

Check search, goals, a concept link, the language switch, and saving and removing a practice. Check both desktop and mobile layouts. Include reproduction steps for UI issues.
