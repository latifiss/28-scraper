const { scrapeUsSp500 } = require('./usa500');
const { scrapeUsNasdaq100 } = require('./usa100');
const { scrapeUsDow30 } = require('./usa30');
const { scrapeJpNikkei225 } = require('./japan225');
const { scrapeUkFtse100 } = require('./uk100');
const { scrapeDeDax } = require('./germany');
const { scrapeFrCac40 } = require('./france40');
const { scrapeItFtsemib } = require('./italy40');
const { scrapeEsIbex35 } = require('./spain');
const { scrapeAuAsx200 } = require('./australia');
const { scrapeCnSseComposite } = require('./china');
const { scrapeInSensex } = require('./india');
const { scrapeCaTsx } = require('./canada');
const { scrapeRuMoex } = require('./russia');
const { scrapeBrIbovespa } = require('./brazil');
const { scrapeMxIpc } = require('./mexico');
const { scrapeZaJseAllShare } = require('./south-africa');
const { scrapeHkHangSeng } = require('./hong-kong');
const { scrapeEuStoxx50 } = require('./euro-area');
const { scrapeNgNse } = require('./nigeria');
const { scrapeZaTop40 } = require('./south-africa-40');
const { scrapeEgEgx30 } = require('./egypt');
const { scrapeMaMasi } = require('./morocco');
const { scrapeTzDsei } = require('./tanzania');
const { scrapeTnTunindex } = require('./tunisia');
const { scrapeGhGseCi } = require('./ghana');
const { scrapeMuSemdex } = require('./mauritius');
const { scrapeUgUseAlsi } = require('./uganda');
const { scrapeNaNsxOverall } = require('./namibia');
const { scrapeBwBsdDci } = require('./botswana');
const { scrapeZwZsi } = require('./zimbabwe');

const scrapers = {
  sp500: scrapeUsSp500,
  nasdaq100: scrapeUsNasdaq100,
  dow30: scrapeUsDow30,
  nikkei225: scrapeJpNikkei225,
  ftse100: scrapeUkFtse100,
  dax: scrapeDeDax,
  cac40: scrapeFrCac40,
  ftsemib: scrapeItFtsemib,
  ibex35: scrapeEsIbex35,
  asx200: scrapeAuAsx200,
  sse: scrapeCnSseComposite,
  sensex: scrapeInSensex,
  tsx: scrapeCaTsx,
  moex: scrapeRuMoex,
  ibovespa: scrapeBrIbovespa,
  ipc: scrapeMxIpc,
  jse: scrapeZaJseAllShare,
  hangseng: scrapeHkHangSeng,
  stoxx50: scrapeEuStoxx50,
  nse: scrapeNgNse,
  za40: scrapeZaTop40,
  egx30: scrapeEgEgx30,
  masi: scrapeMaMasi,
  dsei: scrapeTzDsei,
  tunindex: scrapeTnTunindex,
  gseci: scrapeGhGseCi,
  semdex: scrapeMuSemdex,
  usealsi: scrapeUgUseAlsi,
  nsxoverall: scrapeNaNsxOverall,
  dci: scrapeBwBsdDci,
  zsi: scrapeZwZsi,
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
          `✓ ${key.padEnd(12)} ${String(data.price).padEnd(12)} ${Date.now() - t}ms`,
        );
        return data;
      } catch (err) {
        console.log(
          `✗ ${key.padEnd(12)} ERROR: ${err.message} (${Date.now() - t}ms)`,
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

const sourceIndexes = {
  scrapers,
  scrapeAll,
};

module.exports = {
  sourceIndexes,
};
