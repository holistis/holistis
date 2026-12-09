<!-- profile:hero:start -->
<div align="center">
<img src="./assets/hero.svg?v=0a9a977b" width="100%" alt="Abdellah Ouadoudi, AI agents that ship real fixes and keep the receipts. The merged pull request counts are taken from GitHub and written out below." />
</div>
<!-- profile:hero:end -->

# Abdellah Ouadoudi

I build and test the tools that check whether AI agents, payments and software did what they claim, and I ask other engineers to check my work too. The fixes and advisories below were accepted by the maintainers, and the receipt tools were run or recomputed by other engineers. Every claim links to the place where you can see it yourself.

Open to roles and freelance work in AI agent infrastructure and orchestration, plus CI/CD supply-chain security and AI-agent hardening. Email info@tokenizen.nl

<!-- profile:summary:start -->
I direct AI agents to do real engineering work: research a problem, build the fix, verify it holds, and ship it.

[717 pull requests merged](https://github.com/search?q=author%3Aholistis+is%3Apr+is%3Amerged+is%3Apublic&type=pullrequests): 680 in my own repositories, where the tools below live, and [37 in other people's projects](https://github.com/search?q=author%3Aholistis+is%3Apr+is%3Amerged+-user%3Aholistis+is%3Apublic&type=pullrequests) across 24 projects, [12 of them bug fixes](https://github.com/search?q=author%3Aholistis+is%3Apr+is%3Amerged+-user%3Aholistis+fix+in%3Atitle+is%3Apublic&type=pullrequests).

<sub>Counted from public GitHub data on 2026-12-09.</sub>
<!-- profile:summary:end -->

Where to look first:

- [Building in public](https://github.com/users/holistis/projects/1) is a live board across my repositories. Every card is a real issue or pull request, and the status is the one GitHub reports.
- [Other engineers checked my work](#other-engineers-checked-my-work) lists who recomputed it, who runs it in their own tests and who found bugs in it.
- [Fixes merged in other people's projects](#fixes-merged-in-other-peoples-projects) and [security advisories with credit](#security-advisories-with-credit) are the work that maintainers accepted.

## Other engineers checked my work

A claim that only I make is the weakest kind. These are cases where someone else ran, recomputed or reviewed what I built, and wrote it down in public.

| Who | What they did | Where |
|---|---|---|
| eltociear (pqam) | Ran pqam on two cases I had predicted by reading his code. Both were real bugs, a signature text with spare bits was accepted and a lone surrogate made the verify functions throw. He fixed both the same day and credits the comparison in his README | [his reply](https://github.com/google-agentic-commerce/AP2/issues/250#issuecomment-7384232573), [fix 8baf560](https://github.com/eltociear/pqam/commit/8baf560) |
| OxDeAI maintainers | Reproduced our Go verifier of their authorization spec from a clean clone, 47 of 48, and settled the one case where the spec contradicted itself in their public gap register, after which it is 48 of 48 | [issue 426](https://github.com/oxdeai/oxdeai/issues/426#issuecomment-7347739784) |
| PQSafe (rayc0) | Ran the 11 accept cases of our post-quantum receipt vectors on another machine and runtime (macOS, Node 25.8.1). It is the same verifier as ours, so it is a reproduction and not a second verifier, and the 42 reject cases were not part of the run. Listed in our outside-runs log with their agreement | [outside runs log](https://github.com/holistis/pq-receipt-vectors/blob/6f6ed34/docs/OUTSIDE-RUNS.md), [their report](https://github.com/PQSafe/pqsafe/blob/8093701457763cfd7faa73ca0481ba15e8723010/docs/interop/2026-12-04-receipt-verifier-run.md) |
| Jay Panchal (hil-attest) | Opened two issues from my reading of his in-toto test-result mapping and released 0.2.0 the next morning, with an option that keeps skipped tests out of all three lists and the divergence documented | [issue 1](https://github.com/jay28panchal/hil-attest/issues/1), [release 0.2.0](https://github.com/jay28panchal/hil-attest/releases/tag/v0.2.0) |
| Nirium maintainers | Fixed a fail-open case I reported in their verify Action, credit me in two pull requests, and run 21 of my test cases in their own CI on every change | [pull request 398](https://github.com/nirium-protocol/nirium/pull/398) |
| NSPG13 | Recomputed our known-answer receipt vector with a second library, then rechecked our checker at the pinned commit and found a missing-input case that wrongly passed. We fixed it and posted the new revision on that pull request | [their recomputation](https://github.com/x402-foundation/x402/pull/4215#issuecomment-7046859777), [the missing-input finding](https://github.com/x402-foundation/x402/pull/4215#issuecomment-7139617534) |
| jrosgren (Polkulab) | Wrote a signed pre-payment record format for x402. I built a second reader from his spec and found a line-ending bug in his published key hash, which he fixed and credited. He then cross-ran my vectors and published the run | [changelog](https://github.com/jrosgren/x402-decision-record/blob/main/CHANGELOG.md), [cross-run](https://github.com/jrosgren/x402-decision-record/tree/250813bdd6196aa0f9fa63076981d8c28d4adccd/crossruns/holistis-2026-11-24) |
| ruiruii (sycee) | Wrote a spec for refusal records and asked me to read her section 15 vectors from the text alone. My reader disagreed on 4 of 25 files, all four were fixes to her text, and her README credits the reading | [my report](https://github.com/holistis/agent-receipt-verify/tree/main/research/sycee-section-15-third-reader), [sycee](https://github.com/ruiruii/sycee) |
| goun7 | Wrote a clean-room Python verifier from our spec. It matched all 7 test vectors and now runs on every push in Tamga | [comment](https://github.com/x402-foundation/x402/issues/2887#issuecomment-5687398497) |
| StelarDigital | Ran the metered vector against their own code, 12 of 12 green | [comment](https://github.com/x402-foundation/x402/issues/2833#issuecomment-5680708467) |
| A protocol maintainer (inamprotocol) | Linked our verifier in the official docs | [pull request 143](https://github.com/inamprotocol/inam-protocol/pull/143) |
| A Playwright maintainer | Fixed, the next day, the gap in Playwright's CI guidance that my tool surfaced | [issue 42533](https://github.com/microsoft/playwright/issues/42533), [fix 42563](https://github.com/microsoft/playwright/pull/42563) |
| A sanctions-list library maintainer (qvapay/ofac-sdn) | Confirmed my measurement that the UK source returned an error, found it was worse than one list (the import was all-or-nothing, so the UN and EU lists had stopped refreshing too), and fixed all of it | [issue 10](https://github.com/qvapay/ofac-sdn/issues/10#issuecomment-6857165208), [fix 12](https://github.com/qvapay/ofac-sdn/pull/12) |
| Ethereum Institutional maintainers (ei-digitalassets) | Agreed with my write-up on who holds the owner and agent keys of ERC-3643 (T-REX) tokens and changed their identity map to say it, sourced to the reference contracts. They did not take my census figures | [issue 30](https://github.com/Ethereum-Institutional/ei-digitalassets/issues/30#issuecomment-7045706914), [their commit](https://github.com/Ethereum-Institutional/ei-digitalassets/commit/431d4b7) |
| Bilton (Prokura) | Fixed two bugs I reported the same day, an untested key-rotation boundary and a stale function reference in the docs, and credited the report in the merge | [issue 16](https://github.com/prokura-network/prokura-verify/issues/16), [fix, pull request 18](https://github.com/prokura-network/prokura-verify/pull/18) |

More, such as a draft ERC-8004 convention that reuses our metered delivery block and two projects built on our claim format: [all the evidence](https://github.com/holistis/tokenizen/blob/main/packages/capacity-attest/README.md#checked-by-others-and-what-you-can-check-yourself).

I also compare formats in public: my crosswalk of x402 receipt terms against the trust levels and claim statuses of OWASP Agentic-Evidence, posted with a disclosure that I maintain one of the tools in this area ([first comment](https://github.com/OWASP/Agentic-Evidence/issues/34#issuecomment-7390753531), [follow-up](https://github.com/OWASP/Agentic-Evidence/issues/34#issuecomment-7411288213)), and a table of which x402 receipt proposals a stranger can check ([x402-receipt-matrix](https://github.com/holistis/x402-receipt-matrix)).

How I read other people's work: from the text only, with plausible mistakes planted to see whether the test vectors catch them. In the sycee reading I planted 21, and 15 passed every vector, and the author added vectors that catch them. I also measured our canonical JSON function against another project's byte corpus ([pull request 132](https://github.com/holistis/agent-receipt-verify/pull/132)).

## What I am building now

| Project | What it does |
|---|---|
| [tokenizen](https://github.com/holistis/tokenizen) | Lets AI agents record, in a way anyone can check, whether they got what they paid another agent for over x402. Signed delivery receipts, live on Base mainnet. [Website](https://tokenizen.nl) |
| [pq-receipt-vectors](https://github.com/holistis/pq-receipt-vectors) | 53 open test cases for receipts that carry an old and a new post-quantum signature: what a checker must accept and what it must refuse, an attack battery for other people's checkers, and a [row by row comparison with pqam](https://github.com/holistis/pq-receipt-vectors/blob/main/docs/MAPPING-PQAM.md). MIT |
| [eqty-manifest-check](https://github.com/holistis/eqty-manifest-check) | A recount of a company's published example evidence record from public standards: 163 of 163 blobs, 711 of 711 statements and 366 of 366 signatures recompute, with a written list of what such a pass does not show. MIT |
| [agent-receipt-verify](https://github.com/holistis/agent-receipt-verify) | One command checks whether a paid endpoint follows the x402 spec, no account and no key. Benchmarked against 60 real sellers from the Coinbase index, with the [method in the repo](https://github.com/holistis/agent-receipt-verify/blob/main/bench/methodefout.mjs). Apache-2.0 |
| [bug-bounty-intelligence-mcp](https://github.com/holistis/bug-bounty-intelligence-mcp) and [al-mizaan-judge](https://github.com/holistis/al-mizaan-judge) | A 7-gate check that cuts false positives in smart contract findings, built on [1,032 findings from 10 Sherlock audit contests](https://github.com/holistis/3ilm-mcp) |
| [muraqib](https://github.com/holistis/muraqib) | Nightly Playwright QA that tells you when it stops watching, and opens its own fix pull requests when tests break |
| [al-yad](https://github.com/holistis/al-yad) | A free, open-source, local-first browser agent for your own Chrome, put through an 18-agent adversarial code review and attack runs before release ([write-up](https://x402.tokenizen.nl/yad-security)) |
| [Longevity AI](https://longevityai.nl) | An AI-driven health platform for the Dutch market, live, built solo, roughly 190,000 lines of code |

## Fixes merged in other people's projects

- Puppeteer ([95,828 stars on 2026-11-13](https://github.com/puppeteer/puppeteer), its source files carry Google's copyright): I found three bugs, sent a fix with a test for each, and the team merged all three within 14 hours of opening. [Cookies](https://github.com/puppeteer/puppeteer/pull/15790), [waiting](https://github.com/puppeteer/puppeteer/pull/15791) and [cancelling](https://github.com/puppeteer/puppeteer/pull/15792).
- autoharness ([10,442 stars on 2026-10-28](https://github.com/tigerless-labs/autoharness)): I tested its secret redaction with 17 secret formats in 4 contexts each, found that bare vendor keys stayed readable ([issue 277](https://github.com/tigerless-labs/autoharness/issues/277)), and sent six new rules plus a seeded test. In my 68-case check the leaks went from 20 to 4, and the pull request names the four that are left. Merged by the maintainers ([pull request 278](https://github.com/tigerless-labs/autoharness/pull/278)).
- MCP Inspector ([11,331 stars on 2026-11-18](https://github.com/modelcontextprotocol/inspector)): its contribution policy is issues only, so I reported stray control characters in the terminal interface as a detailed [issue](https://github.com/modelcontextprotocol/inspector/issues/2984). The maintainer wrote and merged the [fix](https://github.com/modelcontextprotocol/inspector/pull/3015) four days later, after rendering the same string on three Ink versions.
- shell-mcp: a command-injection bypass through `find -exec`, fixed with five denylist entries and three tests, [merged](https://github.com/devrelopers/shell-mcp/pull/1) with the maintainer's note that it was "a zero-config bypass".
- x402 core: building a 402 response overwrote part of a route's own extensions declaration, [fixed and merged](https://github.com/x402-foundation/x402/pull/3826).
- A fifth find, a broken UK sanctions source in a flight tracker, was fixed and credited by its maintainer in November 2026. The repository and its owner account no longer open on GitHub, so nobody can check it, and I do not count it.

<!-- profile:merged:start -->
Latest changes merged by other maintainers, of any kind, newest first:

- 2026-12-07 [w3c/vc-di-quantum-resistant#54](https://github.com/w3c/vc-di-quantum-resistant/pull/54) Editorial: two one-word fixes (secret key bytes, SLH-DSA family)
- 2026-11-25 [puppeteer/puppeteer#15804](https://github.com/puppeteer/puppeteer/pull/15804) fix: honor an already aborted signal in waitForFileChooser() and waitForDevicePrompt()
- 2026-11-21 [accensa/x402-facilitator-stellar#654](https://github.com/accensa/x402-facilitator-stellar/pull/654) POST /settle replays a cached success for an Idempotency-Key reused with a different payTo/asset/amount
- 2026-11-18 [paidmcp/directory#21](https://github.com/paidmcp/directory/pull/21) Add listing: Bug Bounty Intelligence, USDC, Base
- 2026-11-17 [puppeteer/puppeteer#15802](https://github.com/puppeteer/puppeteer/pull/15802) fix: keep equals signs in the --user-data-dir value
<!-- profile:merged:end -->

<!-- profile:fixes:start -->
Bug fixes merged by other maintainers, newest first:

- 2026-12-07 [w3c/vc-di-quantum-resistant#54](https://github.com/w3c/vc-di-quantum-resistant/pull/54) Editorial: two one-word fixes (secret key bytes, SLH-DSA family)
- 2026-11-25 [puppeteer/puppeteer#15804](https://github.com/puppeteer/puppeteer/pull/15804) fix: honor an already aborted signal in waitForFileChooser() and waitForDevicePrompt()
- 2026-11-17 [puppeteer/puppeteer#15802](https://github.com/puppeteer/puppeteer/pull/15802) fix: keep equals signs in the --user-data-dir value
- 2026-11-13 [puppeteer/puppeteer#15790](https://github.com/puppeteer/puppeteer/pull/15790) fix(cdp): delete cookies from the page partition for default port pages
- 2026-11-12 [puppeteer/puppeteer#15792](https://github.com/puppeteer/puppeteer/pull/15792) fix: reject immediately when the AbortSignal is already aborted
<!-- profile:fixes:end -->

<sub>The numbers, the two lists above and the project list below refresh on their own from public GitHub data, see [data/evidence.json](data/evidence.json). The links on this page, and the headings they point to, are checked every day by [a workflow](scripts/links-check.mjs).</sub>

## Open source CI security fixes

I check GitHub Actions workflows in popular open-source AI-agent frameworks for the bug class that leaks secrets or lets a security check fail open, above all AI command-line tools (Claude Code, Copilot CLI, Codex) wired into a job that public, untrusted input can trigger, with real secrets in the same job. I flagged 22 repositories. Three are confirmed and fixed, and six I retracted myself after checking my assumption against the tool's own source code. Background: [the original CI-hygiene piece](https://dev.to/holistis/i-spent-a-day-auditing-github-actions-across-a-dozen-ai-agent-frameworks-5fg6) and [the full 22-repository breakdown](https://dev.to/holistis/a-github-comment-can-steal-your-secrets-i-found-22-repositories-where-it-could-1doh).

### Confirmed and fixed

- [pymc-marketing](https://github.com/pymc-labs/pymc-marketing/security/advisories/GHSA-72xh-gfpr-v9hx): public GitHub Security Advisory, severity High, reported by email, fixed within a day, credited as reporter. [Write-up](https://dev.to/holistis/pymc-labs-has-1256-stars-a-github-issue-title-could-still-steal-their-api-key-1hd6).
- [sheepworrier/BilliardsScorer](https://github.com/sheepworrier/BilliardsScorer/commit/734b5e3): script injection plus a missing author check in a `claude-agent.yml` workflow, reported by email, both fixed exactly as reported within two days.
- `github/request-marketplace-action`: an unquoted shell variable in a self-hosted-runner workflow allowed argument injection into a git clone call next to a live privileged token. Reported through GitHub's private vulnerability disclosure process, severity High, credited as reporter (accepted), fix verified live in the current code. The advisory itself is not yet public, so there is no link.

<details>
<summary>Pull requests and issues from the same sweep, none of them merged</summary>

State on 4 December 2026: all 9 pull requests were closed without being merged. Of the 5 issues, 3 are still open and 2 were closed as completed.

Pull requests: [autogen](https://github.com/microsoft/autogen/pull/8205), [semantic-kernel](https://github.com/microsoft/semantic-kernel/pull/14397), [letta-code](https://github.com/letta-ai/letta-code/pull/4279), [adk-python](https://github.com/google/adk-python/pull/7052), [smolagents](https://github.com/huggingface/smolagents/pull/2770), [promptflow](https://github.com/microsoft/promptflow/pull/4221), [langflow](https://github.com/langflow-ai/langflow/pull/14982), [E2B](https://github.com/e2b-dev/E2B/pull/1846), [griptape](https://github.com/griptape-ai/griptape/pull/2307).

Issues: [mem0](https://github.com/mem0ai/mem0/issues/7260), [camel](https://github.com/camel-ai/camel/issues/4322), [goose](https://github.com/aaif-goose/goose/issues/11914), [mastra](https://github.com/mastra-ai/mastra/issues/23298), [n8n](https://github.com/n8n-io/n8n/issues/38018).

</details>

## Security advisories with credit

Published by the maintainers and checkable on each page. I am credited as reporter on all of them.

- [CVE-2026-92440](https://vulnogram.org/seaview/?CVE-2026-92440) (Kong Gateway Enterprise and Kong AI Gateway): severity High, published by the vendor on 30 November 2026, with me credited as finder (holistis) in the CVE record. A routing bug that was already known as a reliability problem lets a request skip the authentication and authorization plugins of the route it was meant for, when route_match_calculation is `original` (the default) with the traditional_compatible or expressions router. The vendor names `strict` as the setting that resolves it.
- [pydantic-ai](https://github.com/pydantic/pydantic-ai/security/advisories/GHSA-gm2p-369w-rcgv): severity Low (CVSS 2.7, as the maintainers set it on 25 November 2026), published 25 November 2026, fixed in 2.74.0, no CVE id. An earlier version of this page said Medium with a CVE; that was wrong and is corrected on 4 December 2026. Realtime session spans recorded ElevenLabs Agents credentials in full when tracing was on.
- [nginx-ui](https://github.com/0xJacky/nginx-ui/security/advisories/GHSA-qpxq-mr8m-wcf2): severity High, published 22 October 2026, fixed in 2.9.0. A follow-up to an earlier advisory: the one-time-password step-up was missing on the system restart, the core-upgrade websocket and the upstream socket update.
- [pymc-marketing](https://github.com/pymc-labs/pymc-marketing/security/advisories/GHSA-72xh-gfpr-v9hx): severity High, published 10 September 2026, described above.
- [langroid](https://github.com/langroid/langroid/security/advisories/GHSA-599m-2rw9-c28w): severity Low, published 21 November 2026, fixed in 0.70.3. Text from retrieved documents was re-parsed as terminal markup in debug output.

## Working together

What I can do for a team, each with public examples above:

- Check a spec or a receipt format with known-answer vectors and a second reader, the way I did for the x402 section 5.5 vectors and the sycee refusal vectors.
- Review how an AI-agent framework handles secrets and terminal output: keys in logs or in files the tool writes, and control characters in what a model prints.
- Review GitHub Actions workflows for secret leaks and for checks that fail open.

The security findings above were found on my own initiative, in passing. Email info@tokenizen.nl.

## All projects

<!-- profile:projects:start -->
- [agent-receipt-verify](https://github.com/holistis/agent-receipt-verify): MCP server and library for verifying agent payment and outcome receipts. Written against the published specs, tested against the protocol authors' own vectors. Latest release [v0.2.1](https://github.com/holistis/agent-receipt-verify/releases/tag/v0.2.1), 2026-10-17. Updated 2026-12-09.
- [al-yad](https://github.com/holistis/al-yad): Yad: a free, open-source, local-first browser agent. Chrome extension (Part A, the hand) + local Companion (Part B, the brain). Your API key is encrypted on your... Latest release [v0.1.2-companion-npm-standin](https://github.com/holistis/al-yad/releases/tag/v0.1.2-companion-npm-standin), 2026-09-11. [Website](https://yadagent.com). Updated 2026-12-08.
- [tokenizen](https://github.com/holistis/tokenizen): Lets AI agents record, in a way anyone can check, whether they actually got what they paid another agent for over x402. Cites and reads the agent-economy stack it... Latest release [v0.5.0](https://github.com/holistis/tokenizen/releases/tag/v0.5.0), 2026-09-06. [Website](https://tokenizen.nl). Updated 2026-12-07.
- [muraqib](https://github.com/holistis/muraqib): Nightly Playwright QA that tells you when it stops watching. npx muraqib doctor finds the silent-cancel bug in any existing setup. Claude opens the fix PR. MIT, no... Latest release [v0.3.4](https://github.com/holistis/muraqib/releases/tag/v0.3.4), 2026-09-29. [Website](https://www.npmjs.com/package/muraqib). Updated 2026-12-07.
- [al-mizaan-judge](https://github.com/holistis/al-mizaan-judge): Strict 7-gate validity judge for a smart-contract bug bounty finding, a second opinion before you spend a Sherlock/Immunefi/Cantina submission. Updated 2026-12-05.
- [automation-guardrails](https://github.com/holistis/automation-guardrails): Two small guardrails for Playwright/Puppeteer: verify you're on the right page, and fill contenteditable/rich-text editors without the silent double-write bug Updated 2026-12-05.
- [3ilm-mcp](https://github.com/holistis/3ilm-mcp): MCP server: 1,032 verified smart contract vulnerability findings from 10 Sherlock audit contests Updated 2026-12-05.
- [muraqib-agent-watch](https://github.com/holistis/muraqib-agent-watch): Free, instant capability check for any MCP server: what can it actually do, and does it say so Updated 2026-12-05.
- [bug-bounty-intelligence-mcp](https://github.com/holistis/bug-bounty-intelligence-mcp): MCP server that scans Solidity repos through a 7-gate verification framework (Al-Mizaan) to cut LLM false positives, benchmarked against Slither; free pattern-search... Latest release [v1.0.3](https://github.com/holistis/bug-bounty-intelligence-mcp/releases/tag/v1.0.3), 2026-07-29. Updated 2026-12-05.
- [claude-memory-trim](https://github.com/holistis/claude-memory-trim): Keeps Claude Code session memory lean by rotating session logs between hot and cold storage. Cuts token cost at session start by 60-80%. Updated 2026-12-05.
- [postmortems](https://github.com/holistis/postmortems): Short technical postmortems: what looked right, what turned out wrong Updated 2026-12-01.
<!-- profile:projects:end -->

## Longevity AI

[Longevity AI](https://longevityai.nl) is an AI-driven health platform for the Dutch market: 28 questions in, a personal 6-month nutrition and lifestyle plan out, no diagnoses or medication advice. Built for people with chronic symptoms but no clear diagnosis, HR wellness programs, and holistic practitioners who want their own client portal. Live, roughly 190,000 lines of code, built solo, TypeScript end to end.

Runs on its own automation: [muraqib](https://github.com/holistis/muraqib) watches it nightly and merges its own fixes, a content pipeline turns new health research into trilingual posts every few hours, and a weekly self-improvement loop scores synthetic patient runs to sharpen the next report. All of it costs a few cents a week.

## Tech stack

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js_24-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![tRPC](https://img.shields.io/badge/tRPC-2596BE?style=flat-square&logo=trpc&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL_9-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=flat-square&logo=drizzle&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity-363636?style=flat-square&logo=solidity&logoColor=white)
![Foundry](https://img.shields.io/badge/Foundry-000000?style=flat-square)
![Rust](https://img.shields.io/badge/Rust-000000?style=flat-square&logo=rust&logoColor=white)
![Claude API](https://img.shields.io/badge/Claude_API-D97757?style=flat-square&logo=anthropic&logoColor=white)
![Claude Agent SDK](https://img.shields.io/badge/Claude_Agent_SDK-D97757?style=flat-square)
![Ollama](https://img.shields.io/badge/Ollama-000000?style=flat-square)
![Base](https://img.shields.io/badge/Base-0052FF?style=flat-square)
![Solana](https://img.shields.io/badge/Solana-9945FF?style=flat-square&logo=solana&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white)
![Railway](https://img.shields.io/badge/Railway-0B0D0E?style=flat-square&logo=railway&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk_Auth-6C47FF?style=flat-square&logo=clerk&logoColor=white)

## Links

Platform: [tokenizen.nl](https://tokenizen.nl)
Live roadmap: [Building in public](https://github.com/users/holistis/projects/1)
Contact: info@tokenizen.nl

<a href="https://www.bestpractices.dev/projects/17511"><img src="./assets/openssf-best-practices.svg" width="64" height="64" align="middle" alt="OpenSSF Best Practices logo" /></a>&nbsp;&nbsp;<a href="https://www.bestpractices.dev/projects/17511"><b>Badge level for project Tokenizen (17511) is passing</b></a>
