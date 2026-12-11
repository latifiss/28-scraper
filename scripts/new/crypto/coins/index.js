const { scrapeBitcoin } = require('./bitcoin');
const { scrapeEthereum } = require('./ethereum');
const { scrapeTether } = require('./tether');
const { scrapeUsdc } = require('./usdc');
const { scrapeBnb } = require('./bnb');
const { scrapeXrp } = require('./xrp');
const { scrapeSolana } = require('./solana');
const { scrapeDogecoin } = require('./dogecoin');

const scrapers = {
  bitcoin: scrapeBitcoin,
  ethereum: scrapeEthereum,
  tether: scrapeTether,
  usdc: scrapeUsdc,
  bnb: scrapeBnb,
  xrp: scrapeXrp,
  solana: scrapeSolana,
  dogecoin: scrapeDogecoin,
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
          `✓ ${key.padEnd(10)} ${String(data.price).padEnd(14)} ${Date.now() - t}ms`,
        );
        return data;
      } catch (err) {
        console.log(
          `✗ ${key.padEnd(10)} ERROR: ${err.message} (${Date.now() - t}ms)`,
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

const sourceCrypto = {
  scrapers,
  scrapeAll,
};

module.exports = {
  sourceCrypto,
};
