# Contributing to upi-qr-kit

Thanks for helping! This is a small, dependency-free library — contributions
that keep it that way are the most welcome.

## Getting started

1. Fork the repository and clone your fork.
2. Make your change in `src/upi-qr-kit.js` (please do not edit
   `vendor/qrcode.js` unless fixing a bug in it).
3. Add or update tests in `test/`.
4. Run the tests: `npm test` — all tests must pass.
5. Open a pull request describing what changed and why.

## Guidelines

- No new runtime dependencies and no external API calls.
- Keep browser + Node compatibility (the library must work in both).
- Match the existing code style (plain functions, clear names).
- For bugs, include the UPI ID format / input that failed (never a real
  person's UPI ID or personal data).

## Reporting issues

Use the issue templates. Include your Node version or browser, the input you
used, what you expected, and what happened.
