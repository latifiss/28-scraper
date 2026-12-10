const axios = require('axios');
const cheerio = require('cheerio');

const scrapeZaJseAllShare = async () => {
  try {
    const url = 'https://tradingeconomics.com/south-africa/stock-market';
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    };

    const response = await axios.get(url, { headers });
    const html = response.data;
    const $ = cheerio.load(html);

    const price = parseFloat($('#market_last').text().trim().replace(/,/g, ''));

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

    const forecastBlock = $('.market-header-value')
      .filter(
        (_, el) =>
          $(el).find('.te-market-header').text().trim() === 'Q4 Forecast',
      )
      .first();
    const q4Forecast = parseFloat(
      forecastBlock.find('span').last().text().trim().replace(/,/g, ''),
    );

    const statsRow = $('table')
      .filter(
        (_, el) =>
          $(el).text().includes('Actual') && $(el).text().includes('Previous'),
      )
      .first();
    const statsCells = statsRow.find('tr').last().find('td');
    const previousPrice = parseFloat(
      $(statsCells[1]).text().trim().replace(/,/g, ''),
    );
    const highestPrice = parseFloat(
      $(statsCells[2]).text().trim().replace(/,/g, ''),
    );
    const lowestPrice = parseFloat(
      $(statsCells[3]).text().trim().replace(/,/g, ''),
    );

    if (Number.isNaN(price)) {
      throw new Error('South Africa JSE All Share price not found');
    }

    return {
      code: 'jse',
      name: 'JSE All Share',
      country: 'South Africa',
      category: 'Stock Market Index',
      price: price,
      percentage_change: dailyPercentageChange,
      monthly_change: parseFloat(monthlyChangeText),
      yearly_change: parseFloat(yearlyChangeText),
      q4_forecast: q4Forecast,
      previous_price: previousPrice,
      highest_price: highestPrice,
      lowest_price: lowestPrice,
      price_history: [
        {
          date: new Date(),
          price: price,
          percentage_change: dailyPercentageChange,
        },
      ],
      last_updated: new Date(),
    };
  } catch (error) {
    console.error('Error scraping FTSE/JSE All Share:', error.message);
    throw error;
  }
};

module.exports = {
  scrapeZaJseAllShare,
};

if (require.main === module) {
  scrapeZaJseAllShare()
    .then((data) => console.log('Scraped data:', data))
    .catch((err) => console.error('Error:', err));
}
