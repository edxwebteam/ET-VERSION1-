import zlib from 'node:zlib';

const COMPRESSIBLE_RE = /^(text\/|application\/(javascript|json|xml|xhtml\+xml|manifest\+json)|image\/svg\+xml)/i;

/**
 * Lightweight streaming Brotli / Gzip middleware using Node built-in zlib.
 * Negotiates `br` first, then `gzip`, setting `Vary: Accept-Encoding`.
 */
export function compressionMiddleware() {
  return function compress(req, res, next) {
    if (req.method === 'HEAD' || req.path === '/api/chat/stream') {
      return next();
    }

    const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();
    let encoding = null;
    if (/\bbr\b/.test(acceptEncoding)) {
      encoding = 'br';
    } else if (/\bgzip\b/.test(acceptEncoding)) {
      encoding = 'gzip';
    }

    if (!encoding) {
      return next();
    }

    const existingVary = res.getHeader('Vary');
    if (!existingVary) {
      res.setHeader('Vary', 'Accept-Encoding');
    } else if (!String(existingVary).toLowerCase().includes('accept-encoding')) {
      res.setHeader('Vary', `${existingVary}, Accept-Encoding`);
    }

    const origWriteHead = res.writeHead.bind(res);
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    let compressor = null;
    let decided = false;

    function shouldCompress() {
      if (res.statusCode === 204 || res.statusCode === 304) return false;
      if (res.getHeader('Content-Encoding')) return false;
      const ct = String(res.getHeader('Content-Type') || '');
      if (!ct || !COMPRESSIBLE_RE.test(ct)) return false;
      const cl = Number(res.getHeader('Content-Length'));
      if (Number.isFinite(cl) && cl > 0 && cl < 512) return false;
      return true;
    }

    function initCompressor() {
      if (decided) return;
      decided = true;
      if (!shouldCompress()) return;

      res.removeHeader('Content-Length');
      res.setHeader('Content-Encoding', encoding);

      compressor =
        encoding === 'br'
          ? zlib.createBrotliCompress({
              params: {
                [zlib.constants.BROTLI_PARAM_QUALITY]: 5
              }
            })
          : zlib.createGzip({ level: 6 });

      compressor.on('data', (chunk) => {
        origWrite(chunk);
      });
      compressor.on('drain', () => {
        res.emit('drain');
      });
      compressor.on('end', () => {
        origEnd();
      });
      compressor.on('error', () => {
        origEnd();
      });
      res.once('close', () => {
        if (!res.writableFinished && compressor && !compressor.destroyed) {
          compressor.destroy();
        }
      });
    }

    res.writeHead = function (statusCode, statusMessage, headers) {
      if (typeof statusMessage === 'object' && statusMessage !== null) {
        for (const [k, v] of Object.entries(statusMessage)) {
          res.setHeader(k, v);
        }
        statusMessage = undefined;
      } else if (typeof headers === 'object' && headers !== null) {
        for (const [k, v] of Object.entries(headers)) {
          res.setHeader(k, v);
        }
      }
      res.statusCode = statusCode;
      initCompressor();
      return origWriteHead(statusCode, statusMessage);
    };

    res.write = function (chunk, enc, cb) {
      if (!decided) {
        initCompressor();
      }
      if (compressor) {
        return compressor.write(chunk, enc, cb);
      }
      return origWrite(chunk, enc, cb);
    };

    res.end = function (chunk, enc, cb) {
      if (!decided) {
        initCompressor();
      }
      if (compressor) {
        if (chunk !== undefined && chunk !== null) {
          compressor.write(chunk, enc);
        }
        if (typeof cb === 'function') {
          compressor.once('end', cb);
        } else if (typeof enc === 'function') {
          compressor.once('end', enc);
        }
        compressor.end();
        return res;
      }
      return origEnd(chunk, enc, cb);
    };

    next();
  };
}
