const { scrapeHeatingOil } = require('./heating-oil');
const { scrapeCrudeOil } = require('./crude-oil');
const { scrapeBrentCrude } = require('./brent');
const { scrapeNaturalGas } = require('./natural-gas');
const { scrapeGasoline } = require('./gasoline');
const { scrapeCoal } = require('./coal');
const { scrapeEthanol } = require('./ethanol');
const { scrapeUranium } = require('./uranium');
const { scrapeGold } = require('./gold');
const { scrapeSilver } = require('./silver');
const { scrapeCopper } = require('./copper');
const { scrapeSteel } = require('./steel');
const { scrapeLithium } = require('./lithium');
const { scrapeIronOreCny } = require('./iron-ore-cny');
const { scrapeIronOre } = require('./iron-ore');
const { scrapePlatinum } = require('./platinum');
const { scrapeScrapAluminum } = require('./scrap-aluminium');
const { scrapeSoybeans } = require('./soybeans');
const { scrapeWheat } = require('./wheat');
const { scrapePalmOil } = require('./palm-oil');
const { scrapeRubber } = require('./rubber');
const { scrapeCoffee } = require('./coffee');
const { scrapeCotton } = require('./cotton');
const { scrapeRice } = require('./rice');
const { scrapeSugar } = require('./sugar');
const { scrapeCocoa } = require('./cocoa');
const { scrapeSunflowerOil } = require('./sunflower-oil');
const { scrapeButter } = require('./butter');
const { scrapeCorn } = require('./corn');
const { scrapeBitumen } = require('./bitumen');
const { scrapeCobalt } = require('./cobalt');
const { scrapeLead } = require('./lead');
const { scrapeAluminum } = require('./aluminium');
const { scrapeTin } = require('./tin');
const { scrapeZinc } = require('./zinc');
const { scrapeMagnesium } = require('./magnesium');
const { scrapeManganese } = require('./manganese');
const { scrapeUrea } = require('./urea');
const { scrapeSulfur } = require('./sulfur');
const { scrapeSodaAsh } = require('./soda-ash');
const { scrapeNickel } = require('./nickel');

const scrapers = {
  brent: scrapeBrentCrude,
  crude_oil: scrapeCrudeOil,
  heating_oil: scrapeHeatingOil,
  natural_gas: scrapeNaturalGas,
  gasoline: scrapeGasoline,
  coal: scrapeCoal,
  ethanol: scrapeEthanol,
  uranium: scrapeUranium,
  gold: scrapeGold,
  silver: scrapeSilver,
  copper: scrapeCopper,
  steel: scrapeSteel,
  lithium: scrapeLithium,
  iron_ore_cny: scrapeIronOreCny,
  iron_ore: scrapeIronOre,
  platinum: scrapePlatinum,
  scrap_aluminum: scrapeScrapAluminum,
  soybeans: scrapeSoybeans,
  wheat: scrapeWheat,
  palm_oil: scrapePalmOil,
  rubber: scrapeRubber,
  coffee: scrapeCoffee,
  cotton: scrapeCotton,
  rice: scrapeRice,
  sugar: scrapeSugar,
  cocoa: scrapeCocoa,
  sunflower_oil: scrapeSunflowerOil,
  butter: scrapeButter,
  corn: scrapeCorn,
  bitumen: scrapeBitumen,
  cobalt: scrapeCobalt,
  lead: scrapeLead,
  aluminum: scrapeAluminum,
  tin: scrapeTin,
  zinc: scrapeZinc,
  magnesium: scrapeMagnesium,
  manganese: scrapeManganese,
  urea: scrapeUrea,
  sulfur: scrapeSulfur,
  soda_ash: scrapeSodaAsh,
  nickel: scrapeNickel,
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
          `✓ ${key.padEnd(16)} ${String(data.price).padEnd(12)} ${Date.now() - t}ms`,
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
