'use strict';

const crypto = require('crypto');

module.exports = function (app) {
  const likesStore = {};

  function anonymizeIp(req) {
    const rawIp =
      (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
      req.socket?.remoteAddress ||
      req.ip ||
      '127.0.0.1';
    const normalizedIp = rawIp === '::1' ? '127.0.0.1' : rawIp.replace(/^::ffff:/, '');
    return crypto.createHash('sha256').update(normalizedIp).digest('hex');
  }

  async function fetchStock(symbol, like, hashedIp) {
    const upperSymbol = String(symbol).toUpperCase();
    const proxyBase = ['https://', 'stock-price-checker-proxy', '.freecodecamp.rocks/v1/stock/'].join('');
    const response = await fetch(proxyBase + encodeURIComponent(upperSymbol) + '/quote');
    const data = await response.json();

    if (!likesStore[upperSymbol]) {
      likesStore[upperSymbol] = new Set();
    }

    if (String(like).toLowerCase() === 'true') {
      likesStore[upperSymbol].add(hashedIp);
    }

    return {
      stock: data.symbol || upperSymbol,
      price: Number(data.latestPrice),
      likes: likesStore[upperSymbol].size
    };
  }

  app.route('/api/stock-prices').get(async function (req, res) {
    try {
      const { stock, like } = req.query;
      const hashedIp = anonymizeIp(req);

      if (Array.isArray(stock)) {
        const [stock1, stock2] = await Promise.all([
          fetchStock(stock[0], like, hashedIp),
          fetchStock(stock[1], like, hashedIp)
        ]);

        return res.json({
          stockData: [
            {
              stock: stock1.stock,
              price: stock1.price,
              rel_likes: stock1.likes - stock2.likes
            },
            {
              stock: stock2.stock,
              price: stock2.price,
              rel_likes: stock2.likes - stock1.likes
            }
          ]
        });
      }

      const singleStock = await fetchStock(stock, like, hashedIp);
      return res.json({ stockData: singleStock });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch stock data' });
    }
  });
};
