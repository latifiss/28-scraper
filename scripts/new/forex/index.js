const { scrapeEurUsd } = require('./eurusd');
const { scrapeGbpUsd } = require('./gbpusd');
const { scrapeAudUsd } = require('./audusd');
const { scrapeNzdUsd } = require('./nzdusd');
const { scrapeUsdJpy } = require('./usdjpy');
const { scrapeUsdCny } = require('./usdcny');
const { scrapeUsdChf } = require('./usdchf');
const { scrapeUsdCad } = require('./usdcad');
const { scrapeUsdMxn } = require('./usdmxn');
const { scrapeUsdInr } = require('./usdinr');
const { scrapeUsdBrl } = require('./usdbrl');
const { scrapeUsdRub } = require('./usdrub');
const { scrapeUsdKrw } = require('./usdkrw');
const { scrapeUsdTry } = require('./usdtry');
const { scrapeUsdSek } = require('./usdsek');
const { scrapeUsdPln } = require('./usdpln');
const { scrapeUsdNok } = require('./usdnok');
const { scrapeUsdZar } = require('./usdzar');
const { scrapeUsdNgn } = require('./usdngn');
const { scrapeUsdZmw } = require('./usdzmw');
const { scrapeUsdEgp } = require('./usdegp');
const { scrapeUsdAoa } = require('./usdaoa');
const { scrapeUsdKes } = require('./usdkes');
const { scrapeUsdEtb } = require('./usdetb');
const { scrapeUsdTzs } = require('./usdtzs');
const { scrapeUsdGhs } = require('./usdghs');
const { scrapeUsdUgx } = require('./usdugx');
const { scrapeUsdXof } = require('./usdxof');
const { scrapeUsdZig } = require('./usdzig');

const { scrapeEurGhs } = require('./eurghs');
const { scrapeGbpGhs } = require('./gbpghs');
const { scrapeAudGhs } = require('./audghs');
const { scrapeNzdGhs } = require('./nzdghs');
const { scrapeGhsJpy } = require('./ghsjpy');
const { scrapeGhsCny } = require('./ghscny');
const { scrapeGhsChf } = require('./ghschf');
const { scrapeGhsCad } = require('./ghscad');
const { scrapeGhsMxn } = require('./ghsmxn');
const { scrapeGhsInr } = require('./ghsinr');
const { scrapeGhsBrl } = require('./ghsbrl');
const { scrapeGhsRub } = require('./ghsrub');
const { scrapeGhsZar } = require('./ghszar');
const { scrapeGhsNgn } = require('./ghsngn');
const { scrapeGhsXof } = require('./ghsxof');

const scrapers = {
  eurusd: scrapeEurUsd,
  gbpusd: scrapeGbpUsd,
  audusd: scrapeAudUsd,
  nzdusd: scrapeNzdUsd,
  usdjpy: scrapeUsdJpy,
  usdcny: scrapeUsdCny,
  usdchf: scrapeUsdChf,
  usdcad: scrapeUsdCad,
  usdmxn: scrapeUsdMxn,
  usdinr: scrapeUsdInr,
  usdbrl: scrapeUsdBrl,
  usdrub: scrapeUsdRub,
  usdkrw: scrapeUsdKrw,
  usdtry: scrapeUsdTry,
  usdsek: scrapeUsdSek,
  usdpln: scrapeUsdPln,
  usdnok: scrapeUsdNok,
  usdzar: scrapeUsdZar,
  usdngn: scrapeUsdNgn,
  usdzmw: scrapeUsdZmw,
  usdegp: scrapeUsdEgp,
  usdaoa: scrapeUsdAoa,
  usdkes: scrapeUsdKes,
  usdetb: scrapeUsdEtb,
  usdtzs: scrapeUsdTzs,
  usdghs: scrapeUsdGhs,
  usdugx: scrapeUsdUgx,
  usdxof: scrapeUsdXof,
  usdzig: scrapeUsdZig,
  eurghs: scrapeEurGhs,
  gbpghs: scrapeGbpGhs,
  audghs: scrapeAudGhs,
  nzdghs: scrapeNzdGhs,
  ghsjpy: scrapeGhsJpy,
  ghscny: scrapeGhsCny,
  ghschf: scrapeGhsChf,
  ghscad: scrapeGhsCad,
  ghsmxn: scrapeGhsMxn,
  ghsinr: scrapeGhsInr,
  ghsbrl: scrapeGhsBrl,
  ghsrub: scrapeGhsRub,
  ghszar: scrapeGhsZar,
  ghsngn: scrapeGhsNgn,
  ghsxof: scrapeGhsXof,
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
          `✓ ${key.padEnd(16)} ${String(data.currentPrice).padEnd(12)} ${Date.now() - t}ms`,
        );
        return data;
      } catch (err) {
        console.log(
          `✗ ${key.padEnd(16)} ERROR: ${err.message} (${Date.now() - t}ms)`,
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

const sourceCommodities = {
  scrapers,
  scrapeAll,
};

module.exports = {
  sourceCommodities,
};
