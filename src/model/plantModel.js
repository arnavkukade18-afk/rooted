// ============================================================
// ROOTED · Living Plant — TRANSPARENT, SIMPLIFIED EDUCATIONAL PLANT MODEL
// ============================================================
// All outputs are ILLUSTRATIVE relative indices, not measurements
// of a particular species. Assumptions are stated in MODEL_NOTES
// and surfaced in the interface.

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

export const DEFAULT_ENV = {
  soilWater: 68,   // % of plant-available water in the root zone
  light: 75,       // % of full sunlight (100% ≈ 1000 µmol photons m⁻² s⁻¹ PPFD)
  temperature: 24, // °C
  co2: 420,        // ppm atmospheric CO₂
  humidity: 55,    // % relative humidity
}

export const PARAM_INFO = {
  soilWater: { label: 'Soil water', unit: '%', min: 0, max: 100, step: 1,
    note: 'Fraction of plant-available water held in the root zone (between wilting point and field capacity).' },
  light: { label: 'Light intensity', unit: '%', min: 0, max: 100, step: 1,
    note: 'Percentage of full midday sunlight; 100% ≈ 1000 µmol m⁻² s⁻¹ photosynthetic photon flux density.' },
  temperature: { label: 'Temperature', unit: '°C', min: 5, max: 45, step: 1,
    note: 'Air and root-zone temperature assumed roughly equal in this simplified model.' },
  co2: { label: 'Carbon dioxide', unit: 'ppm', min: 150, max: 1000, step: 10,
    note: 'Atmospheric CO₂ concentration. Pre-industrial ≈ 280 ppm; today ≈ 420 ppm.' },
  humidity: { label: 'Air humidity', unit: '% RH', min: 15, max: 98, step: 1,
    note: 'Relative humidity of the air around the leaves; controls the vapour pressure deficit.' },
}

export const MODEL_NOTES = [
  'This is a qualitative, deterministic teaching model for a generic C₃ mesophyte — not a crop-yield or engineering predictor.',
  'Light is converted to PPFD (100% ≈ 1000 µmol m⁻² s⁻¹). Vapour pressure deficit uses the Tetens equation with a single air humidity input.',
  'Photosynthesis uses a smooth minimum of light, CO₂ (including stomatal conductance), temperature and water factors — Blackman’s law of limiting factors.',
  'Stomata close in darkness, drought (via ABA signalling), high CO₂ and extreme heat; they open with light and adequate water.',
  'Transpiration is proportional to stomatal aperture × √VPD × hydraulic supply. In steady state, xylem flow equals transpiration.',
  'Growth is a daily carbon balance with fixed allometric partitioning; values are illustrative and omit nutrients, pests, pathogens and phenology.',
]

// ---------- Physical/physiological sub-models ----------

/** Saturation vapour pressure of water (kPa) — Tetens equation. */
export function saturationVP(tempC) {
  return 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3))
}

/** Vapour pressure deficit (kPa): drying power of the air. */
export function vapourPressureDeficit(tempC, humidity) {
  return Math.max(0.02, saturationVP(tempC) * (1 - clamp(humidity, 0, 100) / 100))
}

/** Soil hydraulic supply 0..1: declines as available water approaches wilting point. */
export function hydraulicSupply(soilWater) {
  return clamp((soilWater - 3) / 55, 0, 1)
}

/**
 * Stomatal aperture 0..1 (fraction of full opening).
 * Guard cells integrate light, water status, CO₂ and temperature.
 */
export function stomatalAperture(env) {
  const lightDrive = env.light / (env.light + 18)             // opens in light
  const waterStatus = smoothstep(8, 48, env.soilWater)        // ABA closure under drought
  const co2Factor = clamp(1.14 - (env.co2 - 200) / 2000, 0.62, 1.06)
  const heatFactor = env.temperature > 32
    ? clamp(1 - (env.temperature - 32) / 15, 0.18, 1) : 1
  const coldFactor = env.temperature < 9
    ? clamp(0.45 + (env.temperature - 2) / 12, 0.3, 1) : 1
  return clamp(lightDrive * (0.04 + 0.96 * waterStatus) * co2Factor * heatFactor * coldFactor, 0.02, 1)
}

/** Leaf water potential proxy (MPa, more negative = greater tension). */
export function leafWaterPotential(env, transpirationRel) {
  const supply = hydraulicSupply(env.soilWater)
  return -(0.1 + 1.4 * transpirationRel * (1.25 - 0.45 * supply) + (1 - supply) * 0.9)
}

/** Transpiration: relative rate 0..~1.6 and illustrative mmol m⁻² s⁻¹. */
export function transpiration(env, aperture = stomatalAperture(env)) {
  const vpd = vapourPressureDeficit(env.temperature, env.humidity)
  const supply = hydraulicSupply(env.soilWater)
  const vpdDrive = clamp(Math.sqrt(vpd / 2.4), 0, 1.5)
  const rel = clamp(aperture * vpdDrive * (0.12 + 0.88 * supply), 0, 1.6)
  return { relative: rel, mmol: rel * 3.2, vpd }
}

/** Smooth minimum — approximates Blackman's limiting-factor law without sharp corners. */
function softMin(values, k = 16) {
  return -Math.log(values.reduce((a, v) => a + Math.exp(-k * clamp(v, 0.001, 1)), 0)) / k
}

export const FACTOR_EXPLANATIONS = {
  light: {
    name: 'Light',
    short: 'Not enough photons to drive the light reactions.',
    detail: 'Photosystems II and I need absorbed photons to split water and make ATP and NADPH. In dim light, photon supply — not CO₂ or enzymes — sets the ceiling on sugar production.',
  },
  co2: {
    name: 'Carbon dioxide',
    short: 'Rubisco has little carbon to fix, and stomata limit entry.',
    detail: 'CO₂ enters through stomata and is fixed by Rubisco in the Calvin cycle. At low CO₂, or when stomata are closed, carbon substrate limits the rate even in bright light.',
  },
  temperature: {
    name: 'Temperature',
    short: 'Enzyme kinetics are outside their optimal range.',
    detail: 'Calvin-cycle enzymes such as Rubisco have a temperature optimum near 20–30 °C in many C₃ plants. Cold slows molecular collisions; excessive heat increases photorespiration and denatures proteins.',
  },
  water: {
    name: 'Water',
    short: 'Water deficit closes stomata and strains the water column.',
    detail: 'Water is the electron donor in photosystem II and keeps cells turgid. More importantly, drought triggers abscisic acid (ABA), closing stomata to prevent water loss — which also blocks CO₂ entry.',
  },
}

/**
 * Full plant state from environmental inputs.
 * Photosynthesis rate in illustrative µmol CO₂ m⁻² s⁻¹ (Amax = 22).
 */
export function evaluatePlant(rawEnv) {
  const env = { ...DEFAULT_ENV, ...rawEnv }
  const aperture = stomatalAperture(env)
  const trans = transpiration(env, aperture)
  const supply = hydraulicSupply(env.soilWater)
  const ppfd = env.light * 10

  // Normalised limiting factors (0..1)
  const fLight = 1 - Math.exp(-ppfd / 260)
  const fCo2Raw = Math.max(0, (env.co2 - 50) / (env.co2 - 50 + 260))
  const stomatalConductance = 0.28 + 0.72 * aperture
  const fCo2 = clamp(fCo2Raw * stomatalConductance * 1.45, 0, 1)
  const fTemp = Math.exp(-Math.pow((env.temperature - 25) / 14, 2))
  const fWater = clamp((env.soilWater - 4) / 42, 0, 1)

  const factors = { light: fLight, co2: fCo2, temperature: fTemp, water: fWater }
  const limiting = Object.entries(factors).sort((a, b) => a[1] - b[1])[0][0]
  const photosynthesis = 22 * softMin(Object.values(factors))

  // Dark respiration rises with temperature (Q10 ≈ 2)
  const respiration = 1.35 * Math.pow(2, (env.temperature - 25) / 10)
  const carbonBalance = photosynthesis - respiration
  const wue = photosynthesis / Math.max(0.1, trans.mmol)

  // Visual/physiological state
  const turgor = clamp((env.soilWater - 10) / 48, 0, 1)
  const wilt = 1 - turgor
  const vigor = clamp(photosynthesis / 20, 0, 1)
  const rootAllocation = clamp(0.34 + (1 - supply) * 0.42, 0.32, 0.78)
  const cavitationRisk = clamp((trans.relative * (1 - supply) - 0.18) * 1.4, 0, 1)

  return {
    env, aperture, transpiration: trans.mmol, transpirationRel: trans.relative,
    vpd: trans.vpd, supply, photosynthesis, respiration, carbonBalance, wue,
    factors, limiting, turgor, wilt, vigor, rootAllocation, cavitationRisk,
    waterPotential: leafWaterPotential(env, trans.relative),
    sugarFlow: clamp(photosynthesis / 22, 0, 1),
    xylemFlow: clamp(trans.relative / 1.3, 0, 1),
  }
}

// ---------- Time machine: deterministic 100-day growth ----------
export const SCENARIOS = [
  { id: 'optimal', name: 'Balanced glasshouse', color: '#8fd694', env: { soilWater: 72, light: 80, temperature: 24, co2: 440 } },
  { id: 'drought', name: 'Dry spell', color: '#d9a066', env: { soilWater: 22, light: 85, temperature: 31, co2: 420 } },
  { id: 'shade', name: 'Deep shade', color: '#7ba7c9', env: { soilWater: 75, light: 22, temperature: 21, co2: 420 } },
  { id: 'heat', name: 'Heatwave', color: '#e07a5f', env: { soilWater: 48, light: 95, temperature: 36, co2: 420 } },
  { id: 'future', name: 'CO₂-rich future', color: '#b7d97a', env: { soilWater: 70, light: 80, temperature: 27, co2: 850 } },
]

export const MILESTONES = [
  { day: 1, title: 'Imbibition', text: 'The seed absorbs water; enzymes wake up and respiration restarts.' },
  { day: 3, title: 'Germination', text: 'The radicle (embryonic root) breaks through the seed coat.' },
  { day: 7, title: 'Seedling', text: 'Cotyledons emerge above soil and begin their first photosynthesis.' },
  { day: 18, title: 'First true leaves', text: 'True leaves expand; the root system branches to explore soil.' },
  { day: 45, title: 'Vegetative growth', text: 'Stem elongates and additional leaves build a larger photosynthetic canopy.' },
  { day: 100, title: 'Mature plant', text: 'Biomass reflects the cumulative balance of carbon gain and stress.' },
]

/**
 * Day-by-day deterministic growth. Fixed allometry and no stochasticity.
 * Biomass in illustrative grams; dimensions in cm.
 */
export function simulateGrowth(envInput, days = 100) {
  const env = { ...DEFAULT_ENV, ...envInput, humidity: 55 }
  const out = []
  let germination = 0
  let biomass = 0.04
  let rootBiomass = 0.025
  let shootBiomass = 0.015
  let germinatedDay = null

  for (let day = 0; day <= days; day++) {
    const p = evaluatePlant(env)
    // Germination needs water and moderate temperature
    const germOk = env.soilWater > 14 && env.temperature > 7 && env.temperature < 38
    if (germinatedDay === null && germOk) germination += 0.34
    const germinated = germinatedDay !== null || germination >= 1
    if (germinated && germinatedDay === null) germinatedDay = day

    if (germinated && day > 0) {
      const net = Math.max(-0.04, p.carbonBalance) * 0.015
      biomass = clamp(biomass + net, 0.04, 60)
      const alloc = p.rootAllocation
      rootBiomass += Math.max(0, net) * alloc
      shootBiomass += Math.max(0, net) * (1 - alloc)
      // Stress prunes shoot slightly but roots persist
      if (net < 0) shootBiomass = Math.max(0.01, shootBiomass + net * 0.3)
    }

    const shootHeight = germinated ? clamp(1.2 + 14 * Math.sqrt(shootBiomass), 1, 58) : 0
    const rootDepth = germinated ? clamp(0.8 + 10 * Math.pow(rootBiomass, 0.62), 0.8, 42) : 0.5 + germination * 0.3
    const leafCount = germinated ? clamp(Math.floor(2 + shootBiomass * 0.9), 2, 16) : 0
    const leafArea = germinated ? clamp(0.3 + shootBiomass * 0.8, 0.3, 18) : 0

    out.push({
      day, germinated, germination: clamp(germination, 0, 1),
      biomass, rootBiomass, shootBiomass, shootHeight, rootDepth,
      leafCount, leafArea, vigor: p.vigor, photosynthesis: p.photosynthesis,
      limiting: p.limiting, wilt: p.wilt,
    })
  }
  return out
}
