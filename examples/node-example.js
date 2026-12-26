const kit = require('../src/upi-qr-kit.js');
const fs = require('fs');

const { uri, svg } = kit.generateUpiQr({
  payeeAddress: 'chaiwala@okhdfcbank',
  payeeName: 'Chai Wala',
  amount: 40,
  note: '2 chai'
});

console.log(uri);
fs.writeFileSync('upi-qr.svg', svg);
console.log('Saved upi-qr.svg');
