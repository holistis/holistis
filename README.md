<!-- profile:hero:start -->
<div align="center">
<img src="./assets/hero.svg?v=274878a4" width="100%" alt="Abdellah Ouadoudi, AI agents that ship real fixes and keep the receipts. The numbers in the picture, merged pull requests and the engineers who checked the work, are written out below." />
</div>
<!-- profile:hero:end -->

# Abdellah Ouadoudi

I build and test the tools that check whether AI agents, payments and software did what they claim, and I ask other engineers to check my work too. The fixes and advisories below were accepted by the maintainers, and the receipt tools were run or recomputed by other engineers. Every claim links to the place where you can see it yourself.

Open to roles and freelance work in AI agent infrastructure and orchestration, plus CI/CD supply-chain security and AI-agent hardening. Email info@tokenizen.nl

<!-- profile:summary:start -->
I direct AI agents to do real engineering work: research a problem, build the fix, verify it holds, and ship it.

[758 pull requests merged](https://github.com/search?q=author%3Aholistis+is%3Apr+is%3Amerged+is%3Apublic&type=pullrequests): 721 in my own repositories, where the tools below live, and [37 in other people's projects](https://github.com/search?q=author%3Aholistis+is%3Apr+is%3Amerged+-user%3Aholistis+is%3Apublic&type=pullrequests) across 24 projects, [11 of them bug fixes](https://github.com/search?q=author%3Aholistis+is%3Apr+is%3Amerged+-user%3Aholistis+fix+in%3Atitle+NOT+editorial+NOT+typo+is%3Apublic&type=pullrequests).

<sub>Counted from public GitHub data on 2026-12-26.</sub>
<!-- profile:summary:end -->

Where to look first:

- [Building in public](https://github.com/users/holistis/projects/1) is a live board across my repositories. Every card is a real issue or pull request, and the status is the one GitHub reports.
- [Other engineers checked my work](#other-engineers-checked-my-work) lists who recomputed it, found bugs in it, ran it, confirmed my reports, merged my pull requests or use it, the biggest projects first.
- [Fixes merged in other people's projects](#fixes-merged-in-other-peoples-projects) and [security advisories with credit](#security-advisories-with-credit) are the work that maintainers accepted.
- [A second implementation of AWS Marketplace Agentic Commerce's x402 rules](https://github.com/holistis/agentic-commerce-check), run against AWS's shared fixtures (55 of 55 cases agree), with 27 extra negative test vectors and a mutation matrix that shows which rules the shared fixtures do not test. The published AWS SDKs for TypeScript and Python agree with 26 of the 27 vectors.

<a name="other-engineers-checked-my-work"></a>

<!-- profile:checked:start -->
## 76 other engineers have checked my work so far

35 recomputed, ran or checked my work, or found a bug in it. 41 confirmed a problem I reported, merged a pull request of mine, or use my work in their own. Some did something small, and the full list says exactly what each one did.

| Who | What they did | Where |
|---|---|---|
| <img src="https://github.com/nexu-io.png?size=40" width="20" height="20" alt="" /> Open Design maintainers<br><sub>nexu-io/open-design · 114k stars</sub> | Reviewed, QA-tested with 27 tests and a real Vela run, and merged my bug fix for Vela model ids | [QA approval](https://github.com/nexu-io/open-design/pull/5078#pullrequestreview-4622339607), [review](https://github.com/nexu-io/open-design/pull/5078#pullrequestreview-4619171743) |
| <img src="https://github.com/microsoft.png?size=40" width="20" height="20" alt="" /> Playwright maintainers<br><sub>microsoft/playwright · 103k stars</sub> | Changed Playwright's CI timeout advice after my issue 42533, in the docs and the generated config | [my issue 42533](https://github.com/microsoft/playwright/issues/42533), [pull request 42563](https://github.com/microsoft/playwright/pull/42563) |
| <img src="https://github.com/puppeteer.png?size=40" width="20" height="20" alt="" /> Puppeteer maintainers<br><sub>puppeteer/puppeteer · 96k stars</sub> | Reviewed and merged 5 of my bug-fix pull requests, each with a test | [pull request 15790](https://github.com/puppeteer/puppeteer/pull/15790), [pull request 15792](https://github.com/puppeteer/puppeteer/pull/15792) |
| <img src="https://github.com/aaif-goose.png?size=40" width="20" height="20" alt="" /> goose maintainers<br><sub>aaif-goose/goose · 58.2k stars</sub> | Approved and merged the fix for my issue on 4 unpinned GitHub Actions tags in goose CI | [issue 11914](https://github.com/aaif-goose/goose/issues/11914), [pull request 11989](https://github.com/aaif-goose/goose/pull/11989) |
| <img src="https://github.com/Kong.png?size=40" width="20" height="20" alt="" /> Kong Inc.<br><sub>Kong/kong · 44.6k stars</sub> | Published CVE-2026-92440 (High), credited me: Kong Gateway Enterprise routing could skip auth plugins | [CVE record](https://www.cve.org/CVERecord?id=CVE-2026-92440), [record JSON](https://cveawg.mitre.org/api/cve/CVE-2026-92440) |
| <img src="https://github.com/QwenLM.png?size=40" width="20" height="20" alt="" /> Shaojin Wen (Qwen Code)<br><sub>QwenLM/qwen-code · 31.6k stars</sub> | Tested my open Qwen Code pull request with his own 226-assertion probe: the fix held, 2 of my tests did not | [his probe report](https://github.com/QwenLM/qwen-code/pull/17545#issuecomment-6985387750), [his re-check](https://github.com/QwenLM/qwen-code/pull/17545#issuecomment-6992485215) |
| <img src="https://github.com/better-auth.png?size=40" width="20" height="20" alt="" /> Better Auth maintainers<br><sub>better-auth/better-auth · 31.2k stars</sub> | Shipped the raw-byte TOTP secret fix my two closed pull requests proposed, and credited me as co-author | [co-author note](https://github.com/better-auth/utils/pull/39#issuecomment-6386081939), [commit 8a35595](https://github.com/better-auth/utils/commit/8a3559559edcacbb3ee5d15687a012a51bec962e) |
| <img src="https://github.com/mastra-ai.png?size=40" width="20" height="20" alt="" /> Mastra maintainers<br><sub>mastra-ai/mastra · 30.4k stars</sub> | Deleted the CI workflow I flagged for a script-injection pattern, in pull request 23366 | [my issue 23298](https://github.com/mastra-ai/mastra/issues/23298), [pull request 23366](https://github.com/mastra-ai/mastra/pull/23366) |
| <img src="https://github.com/activepieces.png?size=40" width="20" height="20" alt="" /> Activepieces maintainers<br><sub>activepieces/activepieces · 26.3k stars</sub> | Approved and merged my move of Cal.com triggers off the retired API v1, which failed with HTTP 410 | [approval](https://github.com/activepieces/activepieces/pull/13806#pullrequestreview-4561312678), [pull request 13806](https://github.com/activepieces/activepieces/pull/13806) |
| <img src="https://github.com/pydantic.png?size=40" width="20" height="20" alt="" /> Pydantic AI maintainers<br><sub>pydantic/pydantic-ai · 22k stars</sub> | Published a Low-severity security advisory crediting me as reporter, fixed in pydantic-ai 2.74.0 | [advisory](https://github.com/pydantic/pydantic-ai/security/advisories/GHSA-gm2p-369w-rcgv) |

<b>[See all 76, with what each one did, when, and every link](checked-by-others.md)</b>
<!-- profile:checked:end -->

I also compare formats in public: my crosswalk of x402 receipt terms against the trust levels and claim statuses of OWASP Agentic-Evidence, posted with a disclosure that I maintain one of the tools in this area ([first comment](https://github.com/OWASP/Agentic-Evidence/issues/34#issuecomment-7390753531), [follow-up](https://github.com/OWASP/Agentic-Evidence/issues/34#issuecomment-7411288213)), and a table of which x402 receipt proposals a stranger can check ([x402-receipt-matrix](https://github.com/holistis/x402-receipt-matrix)). The same project's trust vocabulary crosswalk cites agent-receipt-verify directly: in several section 4.2 rows, a section 4.6 criterion on closed observation windows, and a short section 7 note on their own model, which the authors flag as untested against that project's schema ([pull request 80](https://github.com/OWASP/Agentic-Evidence/pull/80)).

How I read other people's work: from the text only, with plausible mistakes planted to see whether the test vectors catch them. In the sycee reading I planted 21, and 15 passed every vector, and the author added vectors that catch them. I also measured my canonical JSON function against another project's byte corpus ([pull request 132](https://github.com/holistis/agent-receipt-verify/pull/132)).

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
- jube-home's anti-money-laundering transaction monitor (121 stars on 2026-12-22): its seeded UK sanctions-list source (OFSI's ConList.csv) had been retired and returned 409; I reported it with the live replacement address ([issue 201](https://github.com/jube-home/aml-fraud-transaction-monitoring/issues/201)). The maintainer rebuilt the sanctions loader for the new source inside the project's wider rewrite, merged six weeks later ([merge commit f2a94c83](https://github.com/jube-home/aml-fraud-transaction-monitoring/commit/f2a94c83930abd15b18a1e2fa76d9bbe2dc9f13c)).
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

- 2026-11-25 [puppeteer/puppeteer#15804](https://github.com/puppeteer/puppeteer/pull/15804) fix: honor an already aborted signal in waitForFileChooser() and waitForDevicePrompt()
- 2026-11-17 [puppeteer/puppeteer#15802](https://github.com/puppeteer/puppeteer/pull/15802) fix: keep equals signs in the --user-data-dir value
- 2026-11-13 [puppeteer/puppeteer#15790](https://github.com/puppeteer/puppeteer/pull/15790) fix(cdp): delete cookies from the page partition for default port pages
- 2026-11-12 [puppeteer/puppeteer#15792](https://github.com/puppeteer/puppeteer/pull/15792) fix: reject immediately when the AbortSignal is already aborted
- 2026-11-12 [puppeteer/puppeteer#15791](https://github.com/puppeteer/puppeteer/pull/15791) fix: use RAF polling for P selectors with pseudo classes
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

Update on adk-python: the gap is gone as of 2026-11-23, but not because this PR got merged. GitHub changed a platform default that made the whole workflow unnecessary, and Google removed it. [Full write-up](https://dev.to/holistis/i-reported-a-secrets-leak-in-googles-adk-python-in-september-it-got-fixed-in-november-but-not-4kk6).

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
- [agent-receipt-verify](https://github.com/holistis/agent-receipt-verify): MCP server and library for verifying agent payment and outcome receipts. Written against the published specs, tested against the protocol authors' own vectors. Latest release [v0.2.1](https://github.com/holistis/agent-receipt-verify/releases/tag/v0.2.1), 2026-10-17. Updated 2026-12-24.
- [tokenizen](https://github.com/holistis/tokenizen): Lets AI agents record, in a way anyone can check, whether they actually got what they paid another agent for over x402. Cites and reads the agent-economy stack it... Latest release [v0.5.0](https://github.com/holistis/tokenizen/releases/tag/v0.5.0), 2026-09-06. [Website](https://tokenizen.nl). Updated 2026-12-24.
- [bug-bounty-intelligence-mcp](https://github.com/holistis/bug-bounty-intelligence-mcp): MCP server that scans Solidity repos through a 7-gate verification framework (Al-Mizaan) to cut LLM false positives, benchmarked against Slither; free pattern-search... Latest release [v1.0.3](https://github.com/holistis/bug-bounty-intelligence-mcp/releases/tag/v1.0.3), 2026-07-29. Updated 2026-12-23.
- [3ilm-mcp](https://github.com/holistis/3ilm-mcp): MCP server: 1,032 verified smart contract vulnerability findings from 10 Sherlock audit contests Updated 2026-12-23.
- [al-mizaan-judge](https://github.com/holistis/al-mizaan-judge): Strict 7-gate validity judge for a smart-contract bug bounty finding, a second opinion before you spend a Sherlock/Immunefi/Cantina submission. Updated 2026-12-19.
- [muraqib](https://github.com/holistis/muraqib): Nightly Playwright QA that tells you when it stops watching. npx muraqib doctor finds the silent-cancel bug in any existing setup. Claude opens the fix PR. MIT, no... Latest release [v0.3.4](https://github.com/holistis/muraqib/releases/tag/v0.3.4), 2026-09-29. [Website](https://www.npmjs.com/package/muraqib). Updated 2026-12-19.
- [al-yad](https://github.com/holistis/al-yad): Yad: a free, open-source, local-first browser agent. Chrome extension (Part A, the hand) + local Companion (Part B, the brain). Your API key is encrypted on your... Latest release [v0.1.2-companion-npm-standin](https://github.com/holistis/al-yad/releases/tag/v0.1.2-companion-npm-standin), 2026-09-11. [Website](https://yadagent.com). Updated 2026-12-19.
- [muraqib-agent-watch](https://github.com/holistis/muraqib-agent-watch): Free, instant capability check for any MCP server: what can it actually do, and does it say so Updated 2026-12-12.
- [automation-guardrails](https://github.com/holistis/automation-guardrails): Two small guardrails for Playwright/Puppeteer: verify you're on the right page, and fill contenteditable/rich-text editors without the silent double-write bug Updated 2026-12-12.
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
