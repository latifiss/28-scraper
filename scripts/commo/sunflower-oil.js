const axios = require('axios');
const cheerio = require('cheerio');

const scrapeSunflowerOil = async () => {
  try {
    const url = 'https://tradingeconomics.com/commodity/sunflower-oil';
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    };

    const response = await axios.get(url, { headers });
    const html = response.data;
    const $ = cheerio.load(html);

    const panel = $('#ctl00_ContentPlaceHolder1_ctl00_ctl00_panel_default');

    if (!panel.length) {
      throw new Error('Sunflower Oil data panel not found');
    }

    const num = (sel) =>
      parseFloat($(sel).first().text().trim().replace(/[%,]/g, ''));

    const price = num('#market_last');
    const dailyChg = num('#market_daily_chg');
    const dailyPchg = num('#market_daily_Pchg');

    const monthlyBlock = $('#market_Mchg_arrow').closest(
      '.market-header-value',
    );
    const yearlyBlock = $('#market_Ychg_arrow').closest('.market-header-value');

    const parseColoredSpan = ($block) => {
      const span = $block.find('span[style*="color"]').first();
      return parseFloat(span.text().trim().replace(/[%,]/g, ''));
    };

    const monthlyPchg = parseColoredSpan(monthlyBlock);
    const yearlyPchg = parseColoredSpan(yearlyBlock);

    const forecastBlock = $('.market-header-value')
      .filter(
        (_, el) =>
          $(el).find('.te-market-header').text().trim() === 'Q4 Forecast',
      )
      .first();
    const q4Forecast = parseFloat(
      forecastBlock.find('span').last().text().trim().replace(/,/g, ''),
    );

    if (Number.isNaN(price)) {
      throw new Error('Sunflower Oil price not found');
    }

    const commodityData = {
      code: 'sunflower_oil',
      name: 'Sunflower Oil',
      unit: 'INR/10 kg',
      category: 'agriculture',
      price: price,
      percentage_change: dailyPchg,
      daily_change: dailyChg,
      monthly_percentage_change: monthlyPchg,
      yearly_percentage_change: yearlyPchg,
      q4_forecast: q4Forecast,
      price_history: [
        {
          date: new Date(),
          price: price,
        },
      ],
      last_updated: new Date(),
    };

    return commodityData;
  } catch (error) {
    console.error('Error scraping Sunflower Oil:', error.message);
    throw error;
  }
};

module.exports = {
  scrapeSunflowerOil,
};

if (require.main === module) {
  scrapeSunflowerOil()
    .then((data) => console.log(data))
    .catch((err) => console.error('Error:', err));
}
