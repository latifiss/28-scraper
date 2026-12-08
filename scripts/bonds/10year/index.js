const { scrapeUs10y } = require('./usa');
const { scrapeUk10y } = require('./uk');
const { scrapeJp10y } = require('./japan');
const { scrapeAu10y } = require('./australia');
const { scrapeDe10y } = require('./germany');
const { scrapeBr10y } = require('./brazil');
const { scrapeRu10y } = require('./russia');
const { scrapeIn10y } = require('./india');
const { scrapeCa10y } = require('./canada');
const { scrapeIt10y } = require('./italy');
const { scrapeFr10y } = require('./france');
const { scrapeZa10y } = require('./south-africa');
const { scrapeCn10y } = require('./china');
const { scrapeCh10y } = require('./switzerland');
const { scrapeMx10y } = require('./mexico');
const { scrapeKr10y } = require('./south-korea');
const { scrapeTr10y } = require('./turkey');
const { scrapeZm10y } = require('./zambia');
const { scrapeKe10y } = require('./kenya');
const { scrapeNg10y } = require('./nigeria');

const scrapers = {
  us10y: scrapeUs10y,
  uk10y: scrapeUk10y,
  jp10y: scrapeJp10y,
  au10y: scrapeAu10y,
  de10y: scrapeDe10y,
  br10y: scrapeBr10y,
  ru10y: scrapeRu10y,
  in10y: scrapeIn10y,
  ca10y: scrapeCa10y,
  it10y: scrapeIt10y,
  fr10y: scrapeFr10y,
  za10y: scrapeZa10y,
  cn10y: scrapeCn10y,
  ch10y: scrapeCh10y,
  mx10y: scrapeMx10y,
  kr10y: scrapeKr10y,
  tr10y: scrapeTr10y,
  zm10y: scrapeZm10y,
  ke10y: scrapeKe10y,
  ng10y: scrapeNg10y,
};

const scrapeAll = async () => {
  const entries = Object.entries(scrapers);
  const settled = await Promise.allSettled(entries.map(([, fn]) => fn()));

  return entries.reduce((acc, [key], i) => {
    const result = settled[i];
    if (result.status === 'fulfilled') {
      acc[key] = result.value;
    } else {
      acc[key] = {
        code: key,
        error: result.reason?.message ?? String(result.reason),
      };
    }
    return acc;
  }, {});
};

if (require.main === module) {
  const started = Date.now();
  const entries = Object.entries(scrapers);

  Promise.allSettled(
    entries.map(async ([key, fn]) => {
      const t = Date.now();
      try {
        const data = await fn();
        console.log(
          `✓ ${key.padEnd(8)} ${String(data.yield).padEnd(10)} ${Date.now() - t}ms`,
        );
        return data;
      } catch (err) {
        console.log(
          `✗ ${key.padEnd(8)} ERROR: ${err.message} (${Date.now() - t}ms)`,
        );
        throw err;
      }
    }),
  ).then((settled) => {
    const ok = settled.filter((s) => s.status === 'fulfilled').length;
    console.log(
      `\n${ok}/${settled.length} succeeded in ${Date.now() - started}ms`,
    );
  });
}

const sourceBonds = {
  scrapers,
  scrapeAll,
};

module.exports = {
  sourceBonds,
};
