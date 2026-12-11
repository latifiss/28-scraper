const axios = require('axios');
require('dotenv').config({ quiet: true });

const scrapeMarketDominance = async () => {
  try {
    const headers = {
      'x-cg-demo-api-key': process.env.COINGECKO_KEY,
    };

    const [globalResponse, fxResponse] = await Promise.all([
      axios.get('https://api.coingecko.com/api/v3/global', { headers }),
      axios.get('https://api.coingecko.com/api/v3/simple/price', {
        headers,
        params: {
          ids: 'tether',
          vs_currencies: 'ngn,ghs,kes,ugx,xof,xaf,zar',
        },
      }),
    ]);

    const data = globalResponse.data.data;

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

    const fx = fxResponse.data.tether || {};

    const totalMarketCap = data.total_market_cap?.usd ?? null;
    const totalVolume = data.total_volume?.usd ?? null;

    const convert = (usdAmount, rate) =>
      usdAmount !== null && rate != null ? usdAmount * rate : null;

    return {
      code: 'market-dominance',
      name: 'Market Dominance',
      category: 'Cryptocurrency',

      overview: {
        total_market_cap_usd: totalMarketCap,
        total_market_cap_ngn: convert(totalMarketCap, fx.ngn),
        total_market_cap_ghs: convert(totalMarketCap, fx.ghs),
        total_market_cap_kes: convert(totalMarketCap, fx.kes),
        total_market_cap_ugx: convert(totalMarketCap, fx.ugx),
        total_market_cap_xof: convert(totalMarketCap, fx.xof),
        total_market_cap_xaf: convert(totalMarketCap, fx.xaf),
        total_market_cap_zar: convert(totalMarketCap, fx.zar),
        total_volume_usd: totalVolume,
        total_volume_ngn: convert(totalVolume, fx.ngn),
        total_volume_ghs: convert(totalVolume, fx.ghs),
        total_volume_kes: convert(totalVolume, fx.kes),
        total_volume_ugx: convert(totalVolume, fx.ugx),
        total_volume_xof: convert(totalVolume, fx.xof),
        total_volume_xaf: convert(totalVolume, fx.xaf),
        total_volume_zar: convert(totalVolume, fx.zar),
        market_cap_change_percentage_24h_usd:
          data.market_cap_change_percentage_24h_usd ?? null,
        volume_change_percentage_24h_usd:
          data.volume_change_percentage_24h_usd ?? null,
        active_cryptocurrencies: data.active_cryptocurrencies ?? null,
        markets: data.markets ?? null,
      },

      dominance: {
        btc_dominance: btc,
        eth_dominance: eth,
        usdt_dominance: usdt,
        usdc_dominance: usdc,
        bnb_dominance: bnb,
        others_dominance: others,
      },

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
