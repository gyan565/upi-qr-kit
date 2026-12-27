# upi-qr-kit

![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)
![Tests](https://img.shields.io/badge/tests-node%20--test-blue.svg)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)

Generate **UPI payment QR codes** in the browser and in Node.js — with
validation for UPI ID, amount and note. No external API calls, no tracking,
works fully offline. Scan the QR with Google Pay, PhonePe, Paytm or any UPI app.

![Demo screenshot](demo-screenshot.png)

> The demo page (`index.html`): a simple form (UPI ID, payee name, amount,
> note), a purple *Generate QR* button, the QR code below it, and the
> encoded `upi://pay?...` string under the QR.

## Features

- Builds a correct `upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...` string
- Validates UPI ID format, amount (positive, max 2 decimals) and note length
- Renders QR as **SVG string**, **canvas**, or a raw **module matrix**
- Same code runs in the browser and in Node.js (>= 18)
- Zero runtime dependencies; the QR engine is vendored (`vendor/qrcode.js`, MIT)

 Live Demo Link 
  https://gyan565.github.io/upi-qr-kit/
  This link will only work until January 26, 2027.

## Install

```bash
git clone https://github.com/gyan565/upi-qr-kit.git
cd upi-qr-kit
npm test
```

Or copy `src/upi-qr-kit.js` and `vendor/qrcode.js` into your project.

## Usage — Node.js

```js
const kit = require('./src/upi-qr-kit.js');

const { uri, svg } = kit.generateUpiQr({
  payeeAddress: 'chaiwala@okhdfcbank',
  payeeName: 'Chai Wala',
  amount: 40,
  note: '2 chai'
});

console.log(uri);
// upi://pay?pa=chaiwala%40okhdfcbank&pn=Chai%20Wala&am=40.00&cu=INR&tn=2%20chai
console.log(svg); // <svg ...>...</svg> — save it or embed it in a page
```

## Usage — Browser

```html
<canvas id="qr"></canvas>
<script src="vendor/qrcode.js"></script>
<script src="src/upi-qr-kit.js"></script>
<script>
  const { uri } = UpiQrKit.generateUpiQr({
    payeeAddress: 'shop@okaxis',
    payeeName: 'My Shop',
    amount: 199
  });
  UpiQrKit.drawQrToCanvas(document.getElementById('qr'), uri, { size: 256 });
</script>
```

See `index.html` for a complete demo page.

## API

| Function | Description |
| --- | --- |
| `buildUpiString(options)` | Returns the `upi://pay?...` URI. Throws on invalid input. |
| `generateUpiQr(options)` | Returns `{ uri, svg, matrix }` in one call. |
| `validateUpiId(id)` | `{ valid, error? }` |
| `validateAmount(amount)` | `{ valid, error? }` — amount is optional |
| `validateNote(note)` | `{ valid, error? }` — max 80 characters |
| `toSvgString(text, options)` | QR as an SVG string |
| `drawQrToCanvas(canvas, text, options)` | Draw QR on a browser canvas |
| `createQrMatrix(text, level)` | Raw `{ size, isDark(row, col) }` matrix |

Options: `payeeAddress` (required), `payeeName`, `amount`, `note`,
`transactionRef`, `currency` (default `INR`), `errorCorrectionLevel`
(`L`/`M`/`Q`/`H`, default `M`), `darkColor`, `lightColor`, `margin`, `size`.

## Tests

```bash
npm test   # uses the built-in node --test runner
```

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT — see [LICENSE](LICENSE). The vendored QR engine
(`vendor/qrcode.js`) is by Kazuhiko Arase, also MIT.
