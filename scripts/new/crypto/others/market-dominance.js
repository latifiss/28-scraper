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

    return {
      code: 'market-dominance',
      name: 'Market Dominance',
      category: 'Cryptocurrency',
      btc_dominance: dominance.btc ?? null,
      eth_dominance: dominance.eth ?? null,
      usdt_dominance: dominance.usdt ?? null,
      usdc_dominance: dominance.usdc ?? null,
      bnb_dominance: dominance.bnb ?? null,
      xrp_dominance: dominance.xrp ?? null,
      sol_dominance: dominance.sol ?? null,
      doge_dominance: dominance.doge ?? null,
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
