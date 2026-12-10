const axios = require('axios');
const cheerio = require('cheerio');

const scrapeUs10y = async () => {
  try {
    const url =
      'https://tradingeconomics.com/united-states/government-bond-yield';
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    };

    const response = await axios.get(url, { headers });
    const html = response.data;
    const $ = cheerio.load(html);

    const yieldValue = parseFloat($('#market_last').text().trim());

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

    const fullName = $('.page-title').first().text().trim();

    const statsRow = $('table')
      .filter(
        (_, el) =>
          $(el).text().includes('Actual') && $(el).text().includes('Previous'),
      )
      .first();
    const statsCells = statsRow.find('tr').last().find('td');
    const previousYield = parseFloat($(statsCells[1]).text().trim());
    const highestYield = parseFloat($(statsCells[2]).text().trim());
    const lowestYield = parseFloat($(statsCells[3]).text().trim());

    if (Number.isNaN(yieldValue)) {
      throw new Error('US 10Y yield not found');
    }

    return {
      code: 'us10y',
      name: 'US 10 Year Treasury Note Yield',
      country: 'United States',
      issuer: 'US Treasury',
      category: 'Government Bond 10Y',
      yield: yieldValue,
      percentage_change: dailyPercentageChange,
      monthly_change: parseFloat(monthlyChangeText),
      yearly_change: parseFloat(yearlyChangeText),
      q4_forecast: q4Forecast,
      previous_yield: previousYield,
      highest_yield: highestYield,
      lowest_yield: lowestYield,
      price: null,
      coupon: null,
      maturity_date: null,
      term_to_maturity: '10Y',
      price_history: [
        {
          date: new Date(),
          price: yieldValue,
          percentage_change: dailyPercentageChange,
        },
      ],
      last_updated: new Date(),
    };
  } catch (error) {
    console.error('Error scraping US 10Y:', error.message);
    throw error;
  }
};

module.exports = {
  scrapeUs10y,
};

if (require.main === module) {
  scrapeUs10y()
    .then((data) => console.log('Scraped data:', data))
    .catch((err) => console.error('Error:', err));
}
