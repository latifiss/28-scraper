const axios = require('axios');
const cheerio = require('cheerio');

const scrapeManganese = async () => {
  try {
    const url = 'https://tradingeconomics.com/commodity/manganese';
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    };

    const response = await axios.get(url, { headers });
    const html = response.data;
    const $ = cheerio.load(html);

    const panel = $('#ctl00_ContentPlaceHolder1_ctl00_ctl00_panel_default');

    if (!panel.length) {
      throw new Error('Manganese data panel not found');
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
      throw new Error('Manganese price not found');
    }

    const commodityData = {
      code: 'manganese',
      name: 'Manganese Ore',
      unit: 'CNY/mtu',
      category: 'metals',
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
    console.error('Error scraping Manganese:', error.message);
    throw error;
  }
};

module.exports = {
  scrapeManganese,
};

if (require.main === module) {
  scrapeManganese()
    .then((data) => console.log(data))
    .catch((err) => console.error('Error:', err));
}
