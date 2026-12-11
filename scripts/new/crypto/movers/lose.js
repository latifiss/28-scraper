const axios = require('axios');
require('dotenv').config({ quiet: true });

const scrapeLosers = async () => {
  try {
    const headers = {
      'x-cg-demo-api-key': process.env.COINGECKO_KEY,
    };

    const marketsResponse = await axios.get(
      'https://api.coingecko.com/api/v3/coins/markets',
      {
        headers,
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: 250,
          page: 1,
          price_change_percentage: '24h,7d,30d',
        },
      },
    );

    const coins = marketsResponse.data;

    if (!Array.isArray(coins) || coins.length === 0) {
      throw new Error('No market data returned from CoinGecko');
    }

    const topLosers = coins
      .filter((c) => c.price_change_percentage_24h !== null)
      .sort(
        (a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h,
      )
      .slice(0, 10);

    const loserIds = topLosers.map((c) => c.id).join(',');

    const priceResponse = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price',
      {
        headers,
        params: {
          ids: loserIds,
          vs_currencies: 'usd,ngn,ghs,kes,ugx,xof,xaf,zar',
        },
      },
    );

    const fxPrices = priceResponse.data;

    const losers = topLosers.map((c) => {
      const prices = fxPrices[c.id] || {};
      return {
        code: c.id,
        name: c.name,
        symbol: c.symbol.toUpperCase(),
        image: c.image ?? null,
        category: 'Cryptocurrency',
        price: c.current_price,
        price_ngn: prices.ngn ?? null,
        price_ghs: prices.ghs ?? null,
        price_kes: prices.kes ?? null,
        price_ugx: prices.ugx ?? null,
        price_xof: prices.xof ?? null,
        price_xaf: prices.xaf ?? null,
        price_zar: prices.zar ?? null,
        market_cap: c.market_cap,
        market_cap_rank: c.market_cap_rank,
        fully_diluted_valuation: c.fully_diluted_valuation,
        total_volume: c.total_volume,
        high_24h: c.high_24h,
        low_24h: c.low_24h,
        price_change_24h: c.price_change_24h,
        percentage_change: c.price_change_percentage_24h,
        price_change_percentage_7d:
          c.price_change_percentage_7d_in_currency ?? null,
        price_change_percentage_30d:
          c.price_change_percentage_30d_in_currency ?? null,
        circulating_supply: c.circulating_supply,
        total_supply: c.total_supply,
        max_supply: c.max_supply,
        ath: c.ath,
        ath_change_percentage: c.ath_change_percentage,
        ath_date: c.ath_date,
        atl: c.atl,
        atl_change_percentage: c.atl_change_percentage,
        atl_date: c.atl_date,
        last_updated: c.last_updated,
        price_history: [
          {
            date: new Date(),
            price: c.current_price,
            percentage_change: c.price_change_percentage_24h,
          },
        ],
      };
    });

    return {
      code: 'losers',
      name: 'Top Losers',
      category: 'Cryptocurrency',
      duration: '24h',
      count: losers.length,
      coins: losers,
      last_updated: new Date(),
    };
  } catch (error) {
    console.error('Error scraping losers:', error.message);
    throw error;
  }
};

module.exports = {
  scrapeLosers,
};

if (require.main === module) {
  scrapeLosers()
    .then((data) => console.log('Scraped data:', data))
    .catch((err) => console.error('Error:', err));
}
