/**
 * upi-qr-kit — Generate UPI payment strings and QR codes.
 * Works in the browser and in Node.js. No external API calls.
 * MIT License.
 */
(function (global, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('../vendor/qrcode.js'));
  } else {
    global.UpiQrKit = factory(global.qrcode);
  }
})(typeof self !== 'undefined' ? self : this, function (qrcode) {
  'use strict';

  var UPI_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,}@[a-zA-Z][a-zA-Z0-9]{1,}$/;
  var MAX_AMOUNT = 200000; // rupees; most UPI apps cap per-transaction amounts
  var MAX_NOTE_LENGTH = 80;

  function validateUpiId(upiId) {
    if (typeof upiId !== 'string' || !UPI_ID_PATTERN.test(upiId.trim())) {
      return { valid: false, error: 'Invalid UPI ID. Expected format like name@okhdfcbank' };
    }
    return { valid: true };
  }

  function validateAmount(amount) {
    if (amount === undefined || amount === null || amount === '') {
      return { valid: true }; // amount is optional; payer enters it
    }
    var value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      return { valid: false, error: 'Amount must be a number greater than 0' };
    }
    if (value > MAX_AMOUNT) {
      return { valid: false, error: 'Amount exceeds the usual UPI limit of ' + MAX_AMOUNT + ' rupees' };
    }
    if (Math.round(value * 100) !== value * 100) {
      return { valid: false, error: 'Amount can have at most 2 decimal places (paise)' };
    }
    return { valid: true };
  }

  function validateNote(note) {
    if (note === undefined || note === null) return { valid: true };
    if (typeof note !== 'string') return { valid: false, error: 'Note must be a string' };
    if (note.length > MAX_NOTE_LENGTH) {
      return { valid: false, error: 'Note must be ' + MAX_NOTE_LENGTH + ' characters or less' };
    }
    return { valid: true };
  }

  /**
   * Build a UPI payment URI: upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...
   * @param {Object} options
   * @param {string} options.payeeAddress  UPI ID, e.g. "shop@okhdfcbank" (required)
   * @param {string} [options.payeeName]   Display name of the payee
   * @param {number|string} [options.amount] Amount in rupees, e.g. 199 or "199.50"
   * @param {string} [options.note]        Transaction note (max 80 chars)
   * @param {string} [options.transactionRef] Your own reference id (tr)
   * @param {string} [options.currency]    Defaults to "INR"
   * @returns {string} the UPI URI
   */
  function buildUpiString(options) {
    options = options || {};
    var pa = options.payeeAddress;
    var check = validateUpiId(pa);
    if (!check.valid) throw new Error(check.error);
    check = validateAmount(options.amount);
    if (!check.valid) throw new Error(check.error);
    check = validateNote(options.note);
    if (!check.valid) throw new Error(check.error);

    var params = ['pa=' + encodeURIComponent(pa.trim())];
    if (options.payeeName) params.push('pn=' + encodeURIComponent(String(options.payeeName)));
    if (options.amount !== undefined && options.amount !== null && options.amount !== '') {
      params.push('am=' + Number(options.amount).toFixed(2));
    }
    params.push('cu=' + encodeURIComponent(options.currency || 'INR'));
    if (options.note) params.push('tn=' + encodeURIComponent(options.note));
    if (options.transactionRef) params.push('tr=' + encodeURIComponent(String(options.transactionRef)));
    return 'upi://pay?' + params.join('&');
  }

  /**
   * Create a QR module matrix for any text.
   * @returns {{size:number, isDark:function(number,number):boolean}}
   */
  function createQrMatrix(text, errorCorrectionLevel) {
    if (!qrcode) throw new Error('QR engine not loaded. Include vendor/qrcode.js before upi-qr-kit.js');
    var qr = qrcode(0, errorCorrectionLevel || 'M'); // 0 = auto version
    qr.addData(String(text), 'Byte');
    qr.make();
    return {
      size: qr.getModuleCount(),
      isDark: function (row, col) { return qr.isDark(row, col); }
    };
  }

  /** Render QR as an SVG string (works in browser and Node). */
  function toSvgString(text, options) {
    options = options || {};
    var margin = options.margin === undefined ? 4 : options.margin;
    var dark = options.darkColor || '#000000';
    var light = options.lightColor || '#ffffff';
    var matrix = createQrMatrix(text, options.errorCorrectionLevel);
    var total = matrix.size + margin * 2;
    var path = '';
    for (var r = 0; r < matrix.size; r++) {
      for (var c = 0; c < matrix.size; c++) {
        if (matrix.isDark(r, c)) path += 'M' + (c + margin) + ' ' + (r + margin) + 'h1v1h-1z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total +
      '" shape-rendering="crispEdges"><rect width="' + total + '" height="' + total +
      '" fill="' + light + '"/><path d="' + path + '" fill="' + dark + '"/></svg>';
  }

  /** Draw QR onto a browser <canvas> element. */
  function drawQrToCanvas(canvas, text, options) {
    options = options || {};
    var margin = options.margin === undefined ? 4 : options.margin;
    var matrix = createQrMatrix(text, options.errorCorrectionLevel);
    var total = matrix.size + margin * 2;
    var scale = Math.max(1, Math.floor((options.size || 256) / total));
    canvas.width = total * scale;
    canvas.height = total * scale;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = options.lightColor || '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = options.darkColor || '#000000';
    for (var r = 0; r < matrix.size; r++) {
      for (var c = 0; c < matrix.size; c++) {
        if (matrix.isDark(r, c)) ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
      }
    }
    return canvas;
  }

  /**
   * One-call helper: validate input, build URI, return QR in several forms.
   * @returns {{uri:string, svg:string, matrix:Object}}
   */
  function generateUpiQr(options) {
    var uri = buildUpiString(options);
    return {
      uri: uri,
      svg: toSvgString(uri, options),
      matrix: createQrMatrix(uri, options && options.errorCorrectionLevel)
    };
  }

  return {
    validateUpiId: validateUpiId,
    validateAmount: validateAmount,
    validateNote: validateNote,
    buildUpiString: buildUpiString,
    createQrMatrix: createQrMatrix,
    toSvgString: toSvgString,
    drawQrToCanvas: drawQrToCanvas,
    generateUpiQr: generateUpiQr
  };
});
