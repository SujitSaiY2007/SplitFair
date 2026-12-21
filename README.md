# SplitFair

**Split group bills fairly, down to the last cent.**

<a href="https://github.com/SujitSaiY2007/SplitFair/actions/workflows/ci.yml"><img alt="ci.yml" src="https://github.com/SujitSaiY2007/SplitFair/actions/workflows/ci.yml/badge.svg?branch=main" /></a> <a href="https://github.com/SujitSaiY2007/SplitFair/actions/workflows/traceloop.yml"><img alt="traceloop.yml" src="https://github.com/SujitSaiY2007/SplitFair/actions/workflows/traceloop.yml/badge.svg?branch=main" /></a>
<a href="https://sujitsaiy2007.github.io/SplitFair/"><img alt="Promise Map" src="https://img.shields.io/badge/Promise%20Map-live-00e2a0?labelColor=0d1019" /></a>
<img alt="Promises kept" src="https://img.shields.io/badge/promises-16%2F16%20kept-00e2a0?labelColor=0d1019" />
<img alt="Mutation score" src="https://img.shields.io/badge/mutation%20score-100%25-00e2a0?labelColor=0d1019" />
<a href="https://github.com/SujitSaiY2007/TraceLoop"><img alt="Checked by TraceLoop" src="https://img.shields.io/badge/checked%20by-TraceLoop-f86800?labelColor=0d1019" /></a>

**Live Promise Map:** https://sujitsaiy2007.github.io/SplitFair/

SplitFair is built requirement by requirement, and every pull request is checked by
[TraceLoop](https://github.com/SujitSaiY2007/TraceLoop), which proves from real test
runs that each promise in [requirements.md](requirements.md) is kept.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run mutation   # Stryker mutation testing of src/lib
```

## How it is built

1. The promises come first, in [requirements.md](requirements.md), written in EARS form.
2. Each pull request adds one small feature, and each test names the promise it proves (`REQ-2.1 ...`).
3. TraceLoop runs on the pull request, maps every test and surviving mutant to a promise, and fails the check when a promise the PR touches is untested, failing, weakly tested or changed in meaning.

## What TraceLoop caught

All 21 tests passed on the first push of the features PR, yet TraceLoop's first report found only 8 of 16 promises kept: 8 were Weak because mutants survived in the split, settle-up, saving and summary code (mutation score 81%). The tests were strengthened and code that hid equivalent mutants was simplified. Now 16 of 16 promises are kept with 31 tests and a mutation score of 100%.

## Team

Built for Hacksphere 2026 by **Sujit Sai Y**, **Ramsrivathsan R** and **Utkarsh Saxena** (School of Computer Science and Engineering, VIT), as a case study for [TraceLoop](https://github.com/SujitSaiY2007/TraceLoop).

## License

[MIT](LICENSE)
