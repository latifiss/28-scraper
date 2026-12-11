const axios = require('axios');
require('dotenv').config({ quiet: true });

const scrapeMarketDominance = async () => {
  try {
    const url = 'https://api.coingecko.com/api/v3/global';
    const headers = {
      'x-cg-demo-api-key': process.env.COINGECKO_KEY,
    };

    const response = await axios.get(url, { headers });
    const data = response.data.data;

    if (!data || !data.market_cap_percentage) {
      throw new Error('Global market data not found in response');
    }

    const dominance = data.market_cap_percentage;

    const btc = dominance.btc ?? null;
    const eth = dominance.eth ?? null;
    const usdt = dominance.usdt ?? null;
    const usdc = dominance.usdc ?? null;
    const bnb = dominance.bnb ?? null;

    const namedSum = [btc, eth, usdt, usdc, bnb]
      .filter((v) => v !== null)
      .reduce((sum, v) => sum + v, 0);

    const others = namedSum > 0 ? Math.max(0, 100 - namedSum) : null;

    return {
      code: 'market-dominance',
      name: 'Market Dominance',
      category: 'Cryptocurrency',
      btc_dominance: btc,
      eth_dominance: eth,
      usdt_dominance: usdt,
      usdc_dominance: usdc,
      bnb_dominance: bnb,
      others_dominance: others,
      total_market_cap_usd: data.total_market_cap?.usd ?? null,
      total_volume_usd: data.total_volume?.usd ?? null,
      market_cap_change_percentage_24h_usd:
        data.market_cap_change_percentage_24h_usd ?? null,
      volume_change_percentage_24h_usd:
        data.volume_change_percentage_24h_usd ?? null,
      active_cryptocurrencies: data.active_cryptocurrencies ?? null,
      markets: data.markets ?? null,
      last_updated: data.updated_at
        ? new Date(data.updated_at * 1000)
        : new Date(),
    };
  } catch (error) {
    console.error('Error scraping market dominance:', error.message);
    throw error;
  }
};

module.exports = {
  scrapeMarketDominance,
};

if (require.main === module) {
  scrapeMarketDominance()
    .then((data) => console.log('Scraped data:', data))
    .catch((err) => console.error('Error:', err));
}
