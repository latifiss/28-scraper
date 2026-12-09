const { scrapeUs5y } = require('./usa');
const { scrapeUk5y } = require('./uk');
const { scrapeJp5y } = require('./japan');
const { scrapeAu5y } = require('./australia');
const { scrapeBr5y } = require('./brazil');
const { scrapeDe5y } = require('./germany');
const { scrapeRu5y } = require('./russia');
const { scrapeIn5y } = require('./india');
const { scrapeCa5y } = require('./canada');
const { scrapeIt5y } = require('./italy');
const { scrapeFr5y } = require('./france');
const { scrapeZa5y } = require('./south-africa');
const { scrapeCn5y } = require('./china');

const scrapers = {
  us5y: scrapeUs5y,
  uk5y: scrapeUk5y,
  jp5y: scrapeJp5y,
  au5y: scrapeAu5y,
  br5y: scrapeBr5y,
  de5y: scrapeDe5y,
  ru5y: scrapeRu5y,
  in5y: scrapeIn5y,
  ca5y: scrapeCa5y,
  it5y: scrapeIt5y,
  fr5y: scrapeFr5y,
  za5y: scrapeZa5y,
  cn5y: scrapeCn5y,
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
