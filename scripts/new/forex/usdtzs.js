const axios = require('axios');
const cheerio = require('cheerio');

const scrapeUsdTzs = async () => {
  try {
    const url = 'https://tradingeconomics.com/tanzania/currency';
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    };

    const response = await axios.get(url, { headers });
    const html = response.data;
    const $ = cheerio.load(html);

    const currentPrice = parseFloat(
      $('#market_last').text().trim().replace(/,/g, ''),
    );

    const dailyPctChangeElement = $(
      '.te-market-changes-spacing #market_daily_Pchg',
    );
    const dailyPercentageChangeText = dailyPctChangeElement
      .text()
      .trim()
      .replace('%', '');
    const dailyPercentageChange = parseFloat(dailyPercentageChangeText);

    const monthlyChangeText = $('.market-header-value:nth-child(3) span:last')
      .text()
      .trim()
      .replace('%', '');
    const yearlyChangeText = $('.market-header-value:nth-child(4) span:last')
      .text()
      .trim()
      .replace('%', '');

    return {
      code: 'usdtzs',
      name: 'US Dollar Tanzanian Shilling Exchange Rate - USD/TZS',
      from_currency: 'US Dollar',
      from_code: 'USD',
      to_currency: 'Tanzanian Shilling',
      to_code: 'TZS',
      currentPrice: currentPrice,
      percentage_change: dailyPercentageChange,
      monthly_change: parseFloat(monthlyChangeText),
      yearly_change: parseFloat(yearlyChangeText),
      price_history: [
        {
          date: new Date(),
          price: currentPrice,
          percentage_change: dailyPercentageChange,
        },
      ],
      last_updated: new Date(),
    };
  } catch (error) {
    console.error('Error scraping USD/TZS data:', error);
    throw error;
  }
};

module.exports = {
  scrapeUsdTzs,
};

if (require.main === module) {
  scrapeUsdTzs()
    .then((data) => console.log('Scraped data:', data))
    .catch((err) => console.error('Error:', err));
}
