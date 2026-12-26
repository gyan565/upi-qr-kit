const { test } = require('node:test');
const assert = require('node:assert/strict');
const kit = require('../src/upi-qr-kit.js');

test('validateUpiId accepts common handles', () => {
  for (const id of ['shop@okhdfcbank', '9876543210@paytm', 'my.name-1@okaxis', 'abc@ybl']) {
    assert.equal(kit.validateUpiId(id).valid, true, id);
  }
});

test('validateUpiId rejects bad ids', () => {
  for (const id of ['', 'no-at-sign', '@okhdfcbank', 'a@b', 'has space@okaxis', 123, null]) {
    assert.equal(kit.validateUpiId(id).valid, false, String(id));
  }
});

test('validateAmount', () => {
  assert.equal(kit.validateAmount(undefined).valid, true);
  assert.equal(kit.validateAmount(199.5).valid, true);
  assert.equal(kit.validateAmount(0).valid, false);
  assert.equal(kit.validateAmount(-5).valid, false);
  assert.equal(kit.validateAmount(10.999).valid, false);
  assert.equal(kit.validateAmount(999999).valid, false);
  assert.equal(kit.validateAmount('abc').valid, false);
});

test('buildUpiString encodes a correct upi://pay URI', () => {
  const uri = kit.buildUpiString({
    payeeAddress: 'chaiwala@okhdfcbank',
    payeeName: 'Chai Wala',
    amount: 40,
    note: '2 chai'
  });
  assert.equal(uri, 'upi://pay?pa=chaiwala%40okhdfcbank&pn=Chai%20Wala&am=40.00&cu=INR&tn=2%20chai');
  const params = new URLSearchParams(uri.split('?')[1]);
  assert.equal(params.get('pa'), 'chaiwala@okhdfcbank');
  assert.equal(params.get('am'), '40.00');
  assert.equal(params.get('cu'), 'INR');
});

test('buildUpiString works without amount and note', () => {
  const uri = kit.buildUpiString({ payeeAddress: 'shop@paytm', payeeName: 'Shop' });
  assert.equal(uri, 'upi://pay?pa=shop%40paytm&pn=Shop&cu=INR');
});

test('buildUpiString throws on invalid input', () => {
  assert.throws(() => kit.buildUpiString({ payeeAddress: 'bad' }), /Invalid UPI ID/);
  assert.throws(() => kit.buildUpiString({ payeeAddress: 'shop@paytm', amount: -1 }), /greater than 0/);
  assert.throws(() => kit.buildUpiString({ payeeAddress: 'shop@paytm', note: 'x'.repeat(81) }), /80 characters/);
});

test('QR matrix has finder patterns in three corners', () => {
  const { matrix, uri } = kit.generateUpiQr({ payeeAddress: 'shop@okaxis', amount: 99 });
  assert.ok(uri.startsWith('upi://pay?'));
  assert.ok(matrix.size >= 21);
  // Finder pattern centers are dark; the ring around them has light modules.
  assert.equal(matrix.isDark(3, 3), true);
  assert.equal(matrix.isDark(3, matrix.size - 4), true);
  assert.equal(matrix.isDark(matrix.size - 4, 3), true);
  assert.equal(matrix.isDark(1, 1), false);
});

test('different amounts produce different QR codes', () => {
  const a = kit.generateUpiQr({ payeeAddress: 'shop@okaxis', amount: 10 });
  const b = kit.generateUpiQr({ payeeAddress: 'shop@okaxis', amount: 20 });
  assert.notEqual(a.svg, b.svg);
});

test('toSvgString returns a valid svg document', () => {
  const svg = kit.toSvgString('upi://pay?pa=shop%40paytm&cu=INR');
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes('viewBox='));
  assert.ok(svg.endsWith('</svg>'));
});
