const axios = require('axios');
require('dotenv').config();

const scrapeEthereum = async () => {
  try {
    const url = 'https://api.coingecko.com/api/v3/coins/ethereum';
    const headers = {
      'x-cg-demo-api-key': process.env.COINGECKO_KEY,
    };

    const [coinResponse, priceResponse] = await Promise.all([
      axios.get(url, { headers }),
      axios.get('https://api.coingecko.com/api/v3/simple/price', {
        headers,
        params: {
          ids: 'ethereum',
          vs_currencies: 'usd,ngn,ghs,kes,ugx,xof,xaf,zar',
        },
      }),
    ]);

    const data = coinResponse.data;
    const md = data.market_data;

    if (!md || !md.current_price) {
      throw new Error('Ethereum market data not found in response');
    }

    const prices = priceResponse.data.ethereum || {};

    return {
      code: 'ethereum',
      name: data.name,
      symbol: data.symbol.toUpperCase(),
      category: 'Cryptocurrency',
      price: md.current_price.usd,
      price_ngn: prices.ngn ?? null,
      price_ghs: prices.ghs ?? null,
      price_kes: prices.kes ?? null,
      price_ugx: prices.ugx ?? null,
      price_xof: prices.xof ?? null,
      price_xaf: prices.xaf ?? null,
      price_zar: prices.zar ?? null,
      market_cap: md.market_cap.usd,
      market_cap_rank: md.market_cap_rank,
      fully_diluted_valuation: md.fully_diluted_valuation.usd,
      total_volume: md.total_volume.usd,
      high_24h: md.high_24h.usd,
      low_24h: md.low_24h.usd,
      price_change_24h: md.price_change_24h,
      percentage_change: md.price_change_percentage_24h,
      price_change_percentage_7d: md.price_change_percentage_7d,
      price_change_percentage_30d: md.price_change_percentage_30d,
      circulating_supply: md.circulating_supply,
      total_supply: md.total_supply,
      max_supply: md.max_supply,
      ath: md.ath.usd,
      ath_change_percentage: md.ath_change_percentage.usd,
      ath_date: md.ath_date.usd,
      atl: md.atl.usd,
      atl_change_percentage: md.atl_change_percentage.usd,
      atl_date: md.atl_date.usd,
      last_updated: md.last_updated,
      price_history: [
        {
          date: new Date(),
          price: md.current_price.usd,
          percentage_change: md.price_change_percentage_24h,
        },
      ],
    };
  } catch (error) {
    console.error('Error scraping Ethereum:', error.message);
    throw error;
  }
};

module.exports = {
  scrapeEthereum,
};

if (require.main === module) {
  scrapeEthereum()
    .then((data) => console.log('Scraped data:', data))
    .catch((err) => console.error('Error:', err));
}
