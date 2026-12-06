// Clock-ahead preload: moves the clock of a test run by KLOK_DAYS days (negative moves it back).
// Use: KLOK_DAYS=45 NODE_OPTIONS="--import ./scripts/klok-vooruit.mjs" node --test scripts/*.test.mjs
// Why: a test that ties a fixed date to the real clock (a 30 day window, an expiry) passes for weeks and then
// fails on a scheduled run. Running the suite with the clock moved ahead shows that failure before it happens.
const days = Number(process.env.KLOK_DAYS || 0);
if (!Number.isFinite(days)) throw new Error(`KLOK_DAYS must be a number, got ${process.env.KLOK_DAYS}`);
const offset = days * 86400000;
const RealDate = Date;

class ShiftedDate extends RealDate {
  constructor(...args) {
    if (args.length === 0) super(RealDate.now() + offset);
    else super(...args);
  }
  static now() {
    return RealDate.now() + offset;
  }
}

if (offset !== 0) globalThis.Date = ShiftedDate;
