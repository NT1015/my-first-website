/**
 * Demo catalog content. Every product, brand and project here is an EXAMPLE (flagged with isDemo)
 * and should be replaced with the company's real data through the admin panel.
 * Photos are from Unsplash (https://unsplash.com/license).
 */
import type { Localized, SpecRow } from "./schema";

const L = (az: string, ru: string, en: string): Localized => ({ az, ru, en });
export const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=2000&q=80`;

export const IMAGES = {
  hero: img("photo-1780396140802-52309c205050"),
  powerTransformer: img("photo-1509390144018-eeaf65052242"),
  poleTransformer: img("photo-1759138884006-0903cf0af1b2"),
  poleTransformer2: img("photo-1786561159138-761c4141424d"),
  substation: img("photo-1777734794648-2bd10e93f0b2"),
  substationFence: img("photo-1790039110126-af52ad70e601"),
  powerStation: img("photo-1509390673020-a5b2450e33f1"),
  insulators: img("photo-1509390221805-d1c887a72a00"),
  insulatorsClose: img("photo-1776251896448-a5eb8ae25e35"),
  factoryEquipment: img("photo-1716191300020-b52dec5b70a8"),
  factoryInterior: img("photo-1496247749665-49cf5b1022e9"),
  factoryMachine: img("photo-1717386255773-1e3037c81788"),
  controlPanel: img("photo-1780034766312-73825064806c"),
  controlPanel2: img("photo-1780034766295-43db0f2a0fb7"),
  switchBox: img("photo-1544724569-5f546fd6f2b5"),
  breakers: img("photo-1576446470246-499c738d1c8e"),
  cableRoll: img("photo-1518181835702-6eef8b4b2113"),
  cableCoil: img("photo-1644238017851-21f15062c213"),
  towers: img("photo-1473341304170-971dccb5ac1e"),
  engineer: img("photo-1621905251189-08b45d6a269e"),
  panelTesting: img("photo-1758101755915-462eddc23f57"),
  drawings: img("photo-1581092160562-40aa08e78837"),
};

export const seedCategories = [
  {
    slug: "power-transformers",
    name: L("Güc transformatorları", "Силовые трансформаторы", "Power transformers"),
    description: L(
      "Yarımstansiyalar və iri sənaye obyektləri üçün 110 kV-a qədər güc transformatorları.",
      "Силовые трансформаторы до 110 кВ для подстанций и крупных промышленных объектов.",
      "Power transformers up to 110 kV for substations and large industrial sites.",
    ),
    image: IMAGES.powerTransformer,
  },
  {
    slug: "distribution-transformers",
    name: L("Paylayıcı transformatorlar", "Распределительные трансформаторы", "Distribution transformers"),
    description: L(
      "6–35 kV şəbəkələrdə son istehlakçıların qidalanması üçün paylayıcı transformatorlar.",
      "Распределительные трансформаторы для питания потребителей в сетях 6–35 кВ.",
      "Distribution transformers supplying end consumers on 6–35 kV networks.",
    ),
    image: IMAGES.poleTransformer2,
  },
  {
    slug: "oil-immersed-transformers",
    name: L("Yağlı transformatorlar", "Масляные трансформаторы", "Oil-immersed transformers"),
    description: L(
      "Hermetik və genişləndirici çənli, ONAN/ONAF soyutmalı yağlı transformatorlar.",
      "Масляные трансформаторы герметичного исполнения и с расширителем, охлаждение ONAN/ONAF.",
      "Hermetically sealed and conservator-type oil-immersed transformers with ONAN/ONAF cooling.",
    ),
    image: IMAGES.substation,
  },
  {
    slug: "dry-type-transformers",
    name: L("Quru tip transformatorlar", "Сухие трансформаторы", "Dry-type transformers"),
    description: L(
      "Binalar, tunellər və yanğın təhlükəsizliyi tələbi yüksək olan obyektlər üçün tökmə qətranlı transformatorlar.",
      "Трансформаторы с литой изоляцией для зданий, тоннелей и объектов с повышенными требованиями пожарной безопасности.",
      "Cast-resin transformers for buildings, tunnels and sites with strict fire-safety requirements.",
    ),
    image: IMAGES.factoryEquipment,
  },
  {
    slug: "voltage-transformers",
    name: L("Gərginlik transformatorları", "Трансформаторы напряжения", "Voltage transformers"),
    description: L(
      "Ölçmə və rele mühafizəsi üçün bir və üçfazalı gərginlik transformatorları.",
      "Одно- и трёхфазные трансформаторы напряжения для измерений и релейной защиты.",
      "Single- and three-phase voltage transformers for metering and protection.",
    ),
    image: IMAGES.insulators,
  },
  {
    slug: "current-transformers",
    name: L("Cərəyan transformatorları", "Трансформаторы тока", "Current transformers"),
    description: L(
      "Alçaq və orta gərginlik üçün ölçmə və mühafizə cərəyan transformatorları.",
      "Измерительные и защитные трансформаторы тока низкого и среднего напряжения.",
      "Metering and protection current transformers for low and medium voltage.",
    ),
    image: IMAGES.insulatorsClose,
  },
  {
    slug: "electrical-panels",
    name: L("Elektrik panelləri", "Электрические щиты", "Electrical panels"),
    description: L(
      "Əsas paylayıcı lövhələr, ATS panelləri və kompensasiya qurğuları.",
      "Главные распределительные щиты, щиты АВР и установки компенсации.",
      "Main distribution boards, ATS panels and power factor correction units.",
    ),
    image: IMAGES.controlPanel,
  },
  {
    slug: "mv-hv-equipment",
    name: L("Orta və yüksək gərginlik avadanlıqları", "Оборудование среднего и высокого напряжения", "Medium and high voltage equipment"),
    description: L(
      "Halqavari paylayıcı qurğular, vakuum açarları və orta gərginlik kameraları.",
      "Кольцевые распределительные устройства, вакуумные выключатели и ячейки среднего напряжения.",
      "Ring main units, vacuum circuit breakers and medium voltage switchgear panels.",
    ),
    image: IMAGES.substationFence,
  },
  {
    slug: "cables-accessories",
    name: L("Kabel və elektrik aksesuarları", "Кабель и электроарматура", "Cables and electrical accessories"),
    description: L(
      "Orta və alçaq gərginlik kabelləri, kabel muftaları və birləşdirici aksesuarlar.",
      "Кабели среднего и низкого напряжения, кабельные муфты и соединительная арматура.",
      "Medium and low voltage cables, cable terminations and jointing accessories.",
    ),
    image: IMAGES.cableRoll,
  },
  {
    slug: "other-equipment",
    name: L("Digər sənaye elektrik avadanlıqları", "Прочее промышленное электрооборудование", "Other industrial electrical equipment"),
    description: L(
      "İfrat gərginlik məhdudlaşdırıcıları, kondensator qurğuları və köməkçi avadanlıq.",
      "Ограничители перенапряжений, конденсаторные установки и вспомогательное оборудование.",
      "Surge arresters, capacitor banks and auxiliary equipment.",
    ),
    image: IMAGES.switchBox,
  },
];

export const seedBrands = [
  { slug: "demo-brand-alpha", name: "Demo Brand Alpha", country: "—" },
  { slug: "demo-brand-beta", name: "Demo Brand Beta", country: "—" },
  { slug: "demo-brand-gamma", name: "Demo Brand Gamma", country: "—" },
];

/* ---------- specification labels ---------- */
const S = {
  power: L("Nominal güc", "Номинальная мощность", "Rated power"),
  hv: L("YG tərəfin nominal gərginliyi", "Номинальное напряжение ВН", "HV rated voltage"),
  lv: L("AG tərəfin nominal gərginliyi", "Номинальное напряжение НН", "LV rated voltage"),
  freq: L("Tezlik", "Частота", "Frequency"),
  phases: L("Faza sayı", "Количество фаз", "Number of phases"),
  vector: L("Birləşmə qrupu", "Схема и группа соединения", "Vector group"),
  cooling: L("Soyutma növü", "Вид охлаждения", "Cooling method"),
  uk: L("Qısa qapanma gərginliyi", "Напряжение короткого замыкания", "Impedance voltage"),
  p0: L("Boş işləmə itkiləri", "Потери холостого хода", "No-load losses"),
  pk: L("Qısa qapanma itkiləri", "Потери короткого замыкания", "Load losses"),
  tap: L("Gərginliyin tənzimlənməsi", "Регулирование напряжения", "Voltage regulation"),
  insulation: L("İzolyasiya sinfi", "Класс нагревостойкости изоляции", "Insulation class"),
  ip: L("Mühafizə dərəcəsi", "Степень защиты", "Degree of protection"),
  weight: L("Ümumi çəki", "Полная масса", "Total weight"),
  dims: L("Qabarit ölçülər (U×E×H)", "Габариты (Д×Ш×В)", "Dimensions (L×W×H)"),
  standard: L("Standart", "Стандарт", "Standard"),
  ratio: L("Transformasiya əmsalı", "Коэффициент трансформации", "Ratio"),
  accuracy: L("Dəqiqlik sinfi", "Класс точности", "Accuracy class"),
  burden: L("Nominal yük", "Номинальная нагрузка", "Rated burden"),
  ratedVoltage: L("Nominal gərginlik", "Номинальное напряжение", "Rated voltage"),
  ratedCurrent: L("Nominal cərəyan", "Номинальный ток", "Rated current"),
  breaking: L("Açma cərəyanı", "Ток отключения", "Breaking current"),
  shortTime: L("Qısamüddətli dözümlülük cərəyanı", "Ток термической стойкости", "Short-time withstand current"),
  insulationMedium: L("İzolyasiya mühiti", "Изолирующая среда", "Insulation medium"),
  installation: L("Quraşdırma", "Установка", "Installation"),
  conductor: L("Keçirici", "Жила", "Conductor"),
  section: L("En kəsiyi", "Сечение", "Cross-section"),
  sheath: L("Xarici örtük", "Наружная оболочка", "Outer sheath"),
  temp: L("İş temperaturu", "Рабочая температура", "Operating temperature"),
  capacity: L("Kompensasiya gücü", "Мощность компенсации", "Compensation power"),
  steps: L("Pillə sayı", "Количество ступеней", "Number of steps"),
  mcov: L("Davamlı işçi gərginlik (Uc)", "Наибольшее рабочее напряжение (Uc)", "Continuous operating voltage (Uc)"),
  discharge: L("Nominal boşalma cərəyanı", "Номинальный разрядный ток", "Nominal discharge current"),
};

const plain = (label: Localized, value: string): SpecRow => ({ label, value });

/* ---------- reusable text fragments ---------- */
const oilApplications = L(
  "Sənaye müəssisələri, yarımstansiyalar, mədən və neft-qaz obyektləri, yaşayış və kommersiya komplekslərinin enerji təchizatı.",
  "Электроснабжение промышленных предприятий, подстанций, горнодобывающих и нефтегазовых объектов, жилых и коммерческих комплексов.",
  "Power supply for industrial plants, substations, mining and oil & gas sites, residential and commercial complexes.",
);

type OilInput = {
  slug: string;
  model: string;
  category: string;
  brand: string;
  kva: number;
  hv: number;
  lv: number;
  cooling: string;
  vector: string;
  uk: string;
  p0: string;
  pk: string;
  tap: string;
  weight: string;
  dims: string;
  image: string;
  featured?: boolean;
  hermetic?: boolean;
};

function kvaLabel(kva: number) {
  return kva >= 10000 ? `${kva / 1000} MVA` : `${kva} kVA`;
}

function oilTransformer(p: OilInput) {
  const power = kvaLabel(p.kva);
  const typeAz = p.hermetic ? "hermetik yağlı" : "yağlı";
  const typeRu = p.hermetic ? "герметичный масляный" : "масляный";
  const typeEn = p.hermetic ? "hermetically sealed oil-immersed" : "oil-immersed";
  return {
    slug: p.slug,
    model: p.model,
    category: p.category,
    brand: p.brand,
    name: L(
      `${p.model} ${typeAz} transformator ${power}, ${p.hv}/${p.lv} kV`,
      `Трансформатор ${typeRu} ${p.model} ${power}, ${p.hv}/${p.lv} кВ`,
      `${p.model} ${typeEn} transformer ${power}, ${p.hv}/${p.lv} kV`,
    ),
    summary: L(
      `Üçfazalı ${typeAz} transformator, ${power}, ${p.hv}/${p.lv} kV, ${p.cooling} soyutma.`,
      `Трёхфазный ${typeRu} трансформатор, ${power}, ${p.hv}/${p.lv} кВ, охлаждение ${p.cooling}.`,
      `Three-phase ${typeEn} transformer, ${power}, ${p.hv}/${p.lv} kV, ${p.cooling} cooling.`,
    ),
    description: L(
      `${p.model} ${p.hv} kV şəbəkədən ${p.lv} kV gərginliyə enerji ötürülməsi üçün nəzərdə tutulmuş üçfazalı ${typeAz} transformatordur. Maqnit keçiricisi soyuq yayılmış elektrotexniki poladdan yığılır, dolaqlar mis keçiricilərdən hazırlanır. ${
        p.hermetic
          ? "Çən tam hermetikdir, yağ hava ilə təmasda olmur və dövri yağ dəyişməsinə ehtiyac qalmır."
          : "Genişləndirici çən və qaz relesi ilə təchiz olunur."
      } Gərginlik ${p.tap} diapazonunda tənzimlənir.`,
      `${p.model} — трёхфазный ${typeRu} трансформатор для понижения напряжения сети ${p.hv} кВ до ${p.lv} кВ. Магнитопровод шихтуется из холоднокатаной электротехнической стали, обмотки выполнены из медного провода. ${
        p.hermetic
          ? "Бак полностью герметичен, масло не контактирует с воздухом и не требует периодической замены."
          : "Оснащается расширителем и газовым реле."
      } Регулирование напряжения: ${p.tap}.`,
      `${p.model} is a three-phase ${typeEn} transformer stepping ${p.hv} kV network voltage down to ${p.lv} kV. The core is built from cold-rolled grain-oriented electrical steel and the windings use copper conductors. ${
        p.hermetic
          ? "The tank is fully sealed, so the oil never contacts air and needs no periodic replacement."
          : "It is equipped with a conservator and a Buchholz relay."
      } Voltage regulation: ${p.tap}.`,
    ),
    applications: oilApplications,
    keyFeatures: [
      L("Mis dolaqlar və aşağı itkili maqnit keçiricisi", "Медные обмотки и магнитопровод с низкими потерями", "Copper windings and low-loss core"),
      L(`${p.cooling} soyutma, açıq və qapalı quraşdırma`, `Охлаждение ${p.cooling}, наружная и внутренняя установка`, `${p.cooling} cooling, indoor and outdoor installation`),
      L("Zavod sınaq protokolu və pasport ilə təhvil", "Поставка с заводским протоколом испытаний и паспортом", "Supplied with factory test report and passport"),
    ],
    specs: [
      plain(S.power, power),
      plain(S.hv, `${p.hv} kV`),
      plain(S.lv, `${p.lv} kV`),
      plain(S.phases, "3"),
      plain(S.freq, "50 Hz"),
      plain(S.vector, p.vector),
      plain(S.cooling, p.cooling),
      plain(S.uk, p.uk),
      plain(S.p0, p.p0),
      plain(S.pk, p.pk),
      plain(S.tap, p.tap),
      plain(S.weight, p.weight),
      plain(S.dims, p.dims),
      plain(S.standard, "IEC 60076"),
    ],
    powerKva: p.kva,
    voltageKv: p.hv,
    cooling: p.cooling,
    phases: 3,
    images: [p.image],
    featured: !!p.featured,
  };
}

function dryTransformer(p: Omit<OilInput, "hermetic" | "category"> & { insulation: string }) {
  const power = kvaLabel(p.kva);
  return {
    slug: p.slug,
    model: p.model,
    category: "dry-type-transformers",
    brand: p.brand,
    name: L(
      `${p.model} quru tip transformator ${power}, ${p.hv}/${p.lv} kV`,
      `Сухой трансформатор ${p.model} ${power}, ${p.hv}/${p.lv} кВ`,
      `${p.model} dry-type transformer ${power}, ${p.hv}/${p.lv} kV`,
    ),
    summary: L(
      `Tökmə epoksid izolyasiyalı quru tip transformator, ${power}, ${p.cooling} soyutma.`,
      `Сухой трансформатор с литой эпоксидной изоляцией, ${power}, охлаждение ${p.cooling}.`,
      `Cast-resin dry-type transformer, ${power}, ${p.cooling} cooling.`,
    ),
    description: L(
      `${p.model} yüksək gərginlik dolaqları vakuum altında epoksid qətranla tökülmüş quru tip transformatordur. Yağ olmadığı üçün yanğın və ekoloji risk minimaldır, bina daxilində yükə yaxın quraşdırıla bilər. Temperatur nəzarəti üçün PTC sensorlar və elektron monitorinq bloku ilə təchiz olunur.`,
      `${p.model} — сухой трансформатор, обмотки ВН которого залиты эпоксидным компаундом под вакуумом. Отсутствие масла минимизирует пожарные и экологические риски и позволяет устанавливать трансформатор внутри здания рядом с нагрузкой. Оснащается датчиками PTC и электронным блоком температурного контроля.`,
      `${p.model} is a dry-type transformer whose HV windings are vacuum-cast in epoxy resin. With no oil, fire and environmental risks are minimal and it can be installed indoors close to the load. It comes with PTC sensors and an electronic temperature monitoring unit.`,
    ),
    applications: L(
      "Ofis və ticarət mərkəzləri, xəstəxanalar, metro və tunellər, məlumat mərkəzləri, sənaye binaları.",
      "Офисные и торговые центры, больницы, метро и тоннели, центры обработки данных, промышленные здания.",
      "Office and retail centres, hospitals, metro and tunnels, data centres, industrial buildings.",
    ),
    keyFeatures: [
      L("Yağsız, yanğın təhlükəsizliyi yüksək", "Без масла, повышенная пожаробезопасность", "Oil-free, high fire safety"),
      L("Aşağı qismən boşalma səviyyəsi", "Низкий уровень частичных разрядов", "Low partial discharge level"),
      L("Temperatur monitorinqi və məcburi soyutma imkanı", "Температурный контроль и возможность принудительного охлаждения", "Temperature monitoring and optional forced cooling"),
    ],
    specs: [
      plain(S.power, power),
      plain(S.hv, `${p.hv} kV`),
      plain(S.lv, `${p.lv} kV`),
      plain(S.phases, "3"),
      plain(S.freq, "50 Hz"),
      plain(S.vector, p.vector),
      plain(S.cooling, p.cooling),
      plain(S.insulation, p.insulation),
      plain(S.uk, p.uk),
      plain(S.p0, p.p0),
      plain(S.pk, p.pk),
      plain(S.tap, p.tap),
      plain(S.ip, "IP00 / IP23"),
      plain(S.weight, p.weight),
      plain(S.dims, p.dims),
      plain(S.standard, "IEC 60076-11"),
    ],
    powerKva: p.kva,
    voltageKv: p.hv,
    cooling: p.cooling,
    phases: 3,
    images: [p.image],
    featured: !!p.featured,
  };
}

type CustomProduct = Omit<ReturnType<typeof oilTransformer>, "powerKva" | "cooling"> & {
  powerKva: number | null;
  cooling: string | null;
};

export const seedProducts: CustomProduct[] = [
  oilTransformer({
    slug: "dm-tdn-10000-110",
    model: "DM-TDN-10000/110",
    category: "power-transformers",
    brand: "demo-brand-alpha",
    kva: 10000,
    hv: 110,
    lv: 11,
    cooling: "ONAF",
    vector: "YNd11",
    uk: "10.5 %",
    p0: "11.5 kW",
    pk: "58 kW",
    tap: "±9×1.78 % (OLTC)",
    weight: "≈ 32 000 kg",
    dims: "6200 × 3900 × 5200 mm",
    image: IMAGES.powerTransformer,
    featured: true,
  }),
  oilTransformer({
    slug: "dm-trdn-25000-110",
    model: "DM-TRDN-25000/110",
    category: "power-transformers",
    brand: "demo-brand-beta",
    kva: 25000,
    hv: 110,
    lv: 10.5,
    cooling: "ONAN/ONAF",
    vector: "YNd11-d11",
    uk: "10.5 %",
    p0: "21 kW",
    pk: "120 kW",
    tap: "±9×1.78 % (OLTC)",
    weight: "≈ 58 000 kg",
    dims: "7400 × 4300 × 5600 mm",
    image: IMAGES.substation,
  }),
  oilTransformer({
    slug: "dm-tmg-400-10",
    model: "DM-TMG-400/10",
    category: "distribution-transformers",
    brand: "demo-brand-alpha",
    kva: 400,
    hv: 10,
    lv: 0.4,
    cooling: "ONAN",
    vector: "Dyn11",
    uk: "4.5 %",
    p0: "0.83 kW",
    pk: "5.4 kW",
    tap: "±2×2.5 % (DETC)",
    weight: "≈ 1 450 kg",
    dims: "1450 × 950 × 1500 mm",
    image: IMAGES.poleTransformer2,
    hermetic: true,
  }),
  oilTransformer({
    slug: "dm-tmg-1000-10",
    model: "DM-TMG-1000/10",
    category: "distribution-transformers",
    brand: "demo-brand-gamma",
    kva: 1000,
    hv: 10,
    lv: 0.4,
    cooling: "ONAN",
    vector: "Dyn11",
    uk: "5.5 %",
    p0: "1.55 kW",
    pk: "10.8 kW",
    tap: "±2×2.5 % (DETC)",
    weight: "≈ 2 900 kg",
    dims: "1850 × 1150 × 1750 mm",
    image: IMAGES.poleTransformer,
    hermetic: true,
    featured: true,
  }),
  oilTransformer({
    slug: "dm-tm-1600-35",
    model: "DM-TM-1600/35",
    category: "oil-immersed-transformers",
    brand: "demo-brand-beta",
    kva: 1600,
    hv: 35,
    lv: 0.4,
    cooling: "ONAN",
    vector: "Yyn0",
    uk: "6.5 %",
    p0: "2.4 kW",
    pk: "16.5 kW",
    tap: "±2×2.5 % (DETC)",
    weight: "≈ 5 200 kg",
    dims: "2400 × 1500 × 2600 mm",
    image: IMAGES.substation,
  }),
  oilTransformer({
    slug: "dm-tm-2500-10",
    model: "DM-TM-2500/10",
    category: "oil-immersed-transformers",
    brand: "demo-brand-alpha",
    kva: 2500,
    hv: 10,
    lv: 0.4,
    cooling: "ONAN",
    vector: "Dyn11",
    uk: "6 %",
    p0: "3.1 kW",
    pk: "23 kW",
    tap: "±2×2.5 % (DETC)",
    weight: "≈ 6 300 kg",
    dims: "2500 × 1500 × 2300 mm",
    image: IMAGES.powerStation,
  }),
  dryTransformer({
    slug: "dm-tsl-630-10",
    model: "DM-TSL-630/10",
    brand: "demo-brand-gamma",
    kva: 630,
    hv: 10,
    lv: 0.4,
    cooling: "AN",
    vector: "Dyn11",
    uk: "6 %",
    p0: "1.3 kW",
    pk: "7.6 kW",
    tap: "±2×2.5 %",
    weight: "≈ 1 900 kg",
    dims: "1600 × 900 × 1550 mm",
    insulation: "F",
    image: IMAGES.factoryEquipment,
    featured: true,
  }),
  dryTransformer({
    slug: "dm-tsl-1250-10",
    model: "DM-TSL-1250/10",
    brand: "demo-brand-alpha",
    kva: 1250,
    hv: 10,
    lv: 0.4,
    cooling: "AN/AF",
    vector: "Dyn11",
    uk: "6 %",
    p0: "2.2 kW",
    pk: "12.5 kW",
    tap: "±2×2.5 %",
    weight: "≈ 3 100 kg",
    dims: "1800 × 1000 × 1900 mm",
    insulation: "F",
    image: IMAGES.factoryMachine,
  }),
  {
    slug: "dm-znol-10",
    model: "DM-ZNOL-10",
    category: "voltage-transformers",
    brand: "demo-brand-beta",
    name: L(
      "DM-ZNOL-10 birfazalı gərginlik transformatoru, 10 kV",
      "Однофазный трансформатор напряжения DM-ZNOL-10, 10 кВ",
      "DM-ZNOL-10 single-phase voltage transformer, 10 kV",
    ),
    summary: L(
      "Torpaqlanmış, tökmə izolyasiyalı ölçü gərginlik transformatoru, 0.5/3P.",
      "Заземляемый измерительный трансформатор напряжения с литой изоляцией, 0.5/3P.",
      "Earthed cast-resin instrument voltage transformer, 0.5/3P.",
    ),
    description: L(
      "DM-ZNOL-10 orta gərginlik kameralarında hesablaşma ölçmələri, rele mühafizəsi və izolyasiya nəzarəti üçün gərginlik siqnalı verən birfazalı transformatordur. Epoksid tökmə gövdə kompakt ölçülər və rütubətə davamlılıq təmin edir.",
      "DM-ZNOL-10 — однофазный трансформатор, формирующий сигнал напряжения для коммерческого учёта, релейной защиты и контроля изоляции в ячейках среднего напряжения. Литой эпоксидный корпус обеспечивает компактность и влагостойкость.",
      "DM-ZNOL-10 is a single-phase transformer providing the voltage signal for revenue metering, relay protection and insulation monitoring in medium voltage switchgear. The cast epoxy body is compact and moisture-resistant.",
    ),
    applications: L(
      "6–10 kV paylayıcı qurğular, KTP və yarımstansiyalarda ölçmə və mühafizə dövrələri.",
      "Цепи измерения и защиты в РУ 6–10 кВ, КТП и подстанциях.",
      "Metering and protection circuits in 6–10 kV switchgear, compact and primary substations.",
    ),
    keyFeatures: [
      L("Ölçmə və mühafizə üçün iki ikinci dolaq", "Две вторичные обмотки для измерения и защиты", "Two secondary windings for metering and protection"),
      L("Tökmə epoksid izolyasiya", "Литая эпоксидная изоляция", "Cast epoxy insulation"),
      L("İstənilən vəziyyətdə quraşdırma", "Установка в любом положении", "Mounting in any position"),
    ],
    specs: [
      plain(S.ratio, "10000/√3 / 100/√3 / 100/3 V"),
      plain(S.accuracy, "0.5 / 3P"),
      plain(S.burden, "75 VA / 200 VA"),
      plain(S.phases, "1"),
      plain(S.freq, "50 Hz"),
      plain(S.insulation, "12/42/75 kV"),
      plain(S.weight, "≈ 26 kg"),
      plain(S.standard, "IEC 61869-3"),
    ],
    powerKva: null,
    voltageKv: 10,
    cooling: null,
    phases: 1,
    images: [IMAGES.insulators],
    featured: false,
  },
  {
    slug: "dm-nami-10",
    model: "DM-NAMI-10",
    category: "voltage-transformers",
    brand: "demo-brand-gamma",
    name: L(
      "DM-NAMI-10 antirezonans üçfazalı gərginlik transformatoru",
      "Антирезонансный трёхфазный трансформатор напряжения DM-NAMI-10",
      "DM-NAMI-10 anti-resonance three-phase voltage transformer",
    ),
    summary: L(
      "Ferrorezonansa davamlı üçfazalı yağlı gərginlik transformatoru, 6–10 kV.",
      "Устойчивый к феррорезонансу трёхфазный масляный трансформатор напряжения, 6–10 кВ.",
      "Ferroresonance-resistant three-phase oil-filled voltage transformer, 6–10 kV.",
    ),
    description: L(
      "DM-NAMI-10 izolə edilmiş neytrallı şəbəkələrdə ferrorezonans hadisələrinə davamlı konstruksiyaya malikdir. Ölçmə, uçot və torpaq qapanmalarına nəzarət üçün istifadə olunur.",
      "DM-NAMI-10 имеет конструкцию, устойчивую к феррорезонансным явлениям в сетях с изолированной нейтралью. Применяется для измерений, учёта и контроля замыканий на землю.",
      "DM-NAMI-10 is designed to withstand ferroresonance in isolated-neutral networks. It is used for metering, revenue accounting and earth-fault monitoring.",
    ),
    applications: L(
      "İzolə edilmiş neytrallı 6–10 kV şəbəkələr, paylayıcı yarımstansiyalar.",
      "Сети 6–10 кВ с изолированной нейтралью, распределительные подстанции.",
      "6–10 kV isolated-neutral networks, distribution substations.",
    ),
    keyFeatures: [
      L("Ferrorezonansa davamlı konstruksiya", "Антирезонансная конструкция", "Anti-resonance design"),
      L("Üçfazalı vahid gövdə", "Трёхфазный единый корпус", "Single three-phase housing"),
      L("Torpaq qapanmasına nəzarət dolağı", "Обмотка контроля изоляции", "Earth-fault monitoring winding"),
    ],
    specs: [
      plain(S.ratio, "10000 / 100 V"),
      plain(S.accuracy, "0.2 / 0.5 / 3P"),
      plain(S.burden, "75 VA"),
      plain(S.phases, "3"),
      plain(S.freq, "50 Hz"),
      plain(S.weight, "≈ 120 kg"),
      plain(S.standard, "IEC 61869-3"),
    ],
    powerKva: null,
    voltageKv: 10,
    cooling: null,
    phases: 3,
    images: [IMAGES.powerStation],
    featured: false,
  },
  {
    slug: "dm-tol-10",
    model: "DM-TOL-10",
    category: "current-transformers",
    brand: "demo-brand-alpha",
    name: L(
      "DM-TOL-10 dayaq tipli cərəyan transformatoru, 10 kV",
      "Опорный трансформатор тока DM-TOL-10, 10 кВ",
      "DM-TOL-10 support-type current transformer, 10 kV",
    ),
    summary: L(
      "Orta gərginlik kameraları üçün 50–2000/5 A ölçmə və mühafizə cərəyan transformatoru.",
      "Трансформатор тока 50–2000/5 А для измерения и защиты в ячейках среднего напряжения.",
      "50–2000/5 A metering and protection current transformer for medium voltage switchgear.",
    ),
    description: L(
      "DM-TOL-10 KRU və KSO kameralarında cərəyan siqnalının ölçmə cihazlarına və rele mühafizəsinə ötürülməsi üçün istifadə edilir. İki və ya üç ikinci dolaqla sifariş edilə bilər.",
      "DM-TOL-10 применяется в ячейках КРУ и КСО для передачи сигнала тока на измерительные приборы и устройства релейной защиты. Может поставляться с двумя или тремя вторичными обмотками.",
      "DM-TOL-10 transfers the current signal to meters and protection relays in metal-clad and metal-enclosed switchgear. Available with two or three secondary windings.",
    ),
    applications: L(
      "6–10 kV paylayıcı qurğular, KTP, sənaye yarımstansiyaları.",
      "РУ 6–10 кВ, КТП, промышленные подстанции.",
      "6–10 kV switchgear, compact substations, industrial substations.",
    ),
    keyFeatures: [
      L("Geniş transformasiya əmsalı diapazonu", "Широкий диапазон коэффициентов трансформации", "Wide range of ratios"),
      L("0.2S hesablaşma dəqiqlik sinfi", "Класс точности 0.2S для коммерческого учёта", "0.2S revenue-grade accuracy"),
      L("Yüksək termiki və dinamiki davamlılıq", "Высокая термическая и динамическая стойкость", "High thermal and dynamic withstand"),
    ],
    specs: [
      plain(S.ratedVoltage, "10 kV"),
      plain(S.ratio, "50…2000 / 5 A"),
      plain(S.accuracy, "0.2S / 0.5 / 10P"),
      plain(S.burden, "10–30 VA"),
      plain(S.shortTime, "40 kA / 3 s"),
      plain(S.freq, "50 Hz"),
      plain(S.weight, "≈ 18 kg"),
      plain(S.standard, "IEC 61869-2"),
    ],
    powerKva: null,
    voltageKv: 10,
    cooling: null,
    phases: 1,
    images: [IMAGES.insulatorsClose],
    featured: false,
  },
  {
    slug: "dm-tshl-066",
    model: "DM-TSHL-0.66",
    category: "current-transformers",
    brand: "demo-brand-beta",
    name: L(
      "DM-TSHL-0.66 alçaq gərginlik cərəyan transformatoru",
      "Трансформатор тока низкого напряжения DM-TSHL-0.66",
      "DM-TSHL-0.66 low voltage current transformer",
    ),
    summary: L(
      "Şin tipli 0.66 kV cərəyan transformatoru, 100–4000/5 A.",
      "Шинный трансформатор тока 0.66 кВ, 100–4000/5 А.",
      "Busbar-type 0.66 kV current transformer, 100–4000/5 A.",
    ),
    description: L(
      "DM-TSHL-0.66 alçaq gərginlik panellərində elektrik enerjisinin uçotu və cərəyan ölçmələri üçün nəzərdə tutulub. Şinə və ya kabelə birbaşa quraşdırılır.",
      "DM-TSHL-0.66 предназначен для учёта электроэнергии и измерения тока в щитах низкого напряжения. Устанавливается непосредственно на шину или кабель.",
      "DM-TSHL-0.66 is intended for energy metering and current measurement in low voltage panels. It mounts directly on a busbar or cable.",
    ),
    applications: L(
      "Əsas paylayıcı lövhələr, uçot panelləri, sənaye və kommersiya obyektləri.",
      "ГРЩ, щиты учёта, промышленные и коммерческие объекты.",
      "Main distribution boards, metering panels, industrial and commercial buildings.",
    ),
    keyFeatures: [
      L("Şin və kabel üçün pəncərə", "Окно для шины и кабеля", "Window for busbar or cable"),
      L("0.5S uçot dəqiqliyi", "Точность учёта 0.5S", "0.5S metering accuracy"),
      L("Plombalanan sıxaclar", "Пломбируемые клеммы", "Sealable terminals"),
    ],
    specs: [
      plain(S.ratedVoltage, "0.66 kV"),
      plain(S.ratio, "100…4000 / 5 A"),
      plain(S.accuracy, "0.5S / 0.5"),
      plain(S.burden, "5–15 VA"),
      plain(S.freq, "50 Hz"),
      plain(S.standard, "IEC 61869-2"),
    ],
    powerKva: null,
    voltageKv: 0.66,
    cooling: null,
    phases: 1,
    images: [IMAGES.breakers],
    featured: false,
  },
  {
    slug: "dm-mdb-2500",
    model: "DM-MDB-2500",
    category: "electrical-panels",
    brand: "demo-brand-gamma",
    name: L(
      "DM-MDB-2500 əsas paylayıcı lövhə, 2500 A",
      "Главный распределительный щит DM-MDB-2500, 2500 А",
      "DM-MDB-2500 main distribution board, 2500 A",
    ),
    summary: L(
      "0.4 kV modul tipli əsas paylayıcı lövhə, Form 4b bölmələrə ayrılma.",
      "Модульный ГРЩ 0.4 кВ, разделение по Form 4b.",
      "Modular 0.4 kV main distribution board with Form 4b segregation.",
    ),
    description: L(
      "DM-MDB-2500 transformatordan gələn enerjinin qəbulu və istehlakçılar arasında paylanması üçün modul konstruksiyalı paneldir. Giriş avtomatları, şin sistemi, çıxış xətləri və ölçmə bölməsi layihəyə uyğun konfiqurasiya edilir.",
      "DM-MDB-2500 — щит модульной конструкции для приёма электроэнергии от трансформатора и её распределения между потребителями. Вводные автоматы, шинная система, отходящие линии и отсек учёта конфигурируются под проект.",
      "DM-MDB-2500 is a modular board receiving power from the transformer and distributing it to loads. Incomers, busbar system, outgoing feeders and metering section are configured to the project.",
    ),
    applications: L(
      "Sənaye müəssisələri, ticarət mərkəzləri, yaşayış kompleksləri, məlumat mərkəzləri.",
      "Промышленные предприятия, торговые центры, жилые комплексы, ЦОД.",
      "Industrial plants, shopping centres, residential complexes, data centres.",
    ),
    keyFeatures: [
      L("Sınaqdan keçmiş tip konstruksiya (IEC 61439)", "Испытанная типовая конструкция (IEC 61439)", "Type-tested design (IEC 61439)"),
      L("Form 4b daxili bölmələr", "Внутреннее разделение Form 4b", "Form 4b internal segregation"),
      L("Rəqəmsal ölçmə və monitorinq imkanı", "Цифровой учёт и мониторинг", "Digital metering and monitoring"),
    ],
    specs: [
      plain(S.ratedVoltage, "400 V AC"),
      plain(S.ratedCurrent, "2500 A"),
      plain(S.shortTime, "65 kA / 1 s"),
      plain(S.ip, "IP31 / IP54"),
      plain(S.freq, "50 Hz"),
      plain(S.standard, "IEC 61439-1/2"),
    ],
    powerKva: null,
    voltageKv: 0.4,
    cooling: null,
    phases: 3,
    images: [IMAGES.controlPanel],
    featured: true,
  },
  {
    slug: "dm-ats-630",
    model: "DM-ATS-630",
    category: "electrical-panels",
    brand: "demo-brand-alpha",
    name: L(
      "DM-ATS-630 ehtiyatın avtomatik qoşulması paneli, 630 A",
      "Щит автоматического ввода резерва DM-ATS-630, 630 А",
      "DM-ATS-630 automatic transfer switch panel, 630 A",
    ),
    summary: L(
      "Şəbəkə–generator və ya iki giriş arasında avtomatik keçid paneli.",
      "Щит АВР для переключения сеть–генератор или между двумя вводами.",
      "Automatic transfer panel between mains and generator or two incomers.",
    ),
    description: L(
      "DM-ATS-630 əsas qidalanma itdikdə yükü avtomatik olaraq ehtiyat mənbəyə keçirir və bərpa olunduqdan sonra geri qaytarır. Kontroller gecikmə vaxtlarının, generator işə salma siqnalının və prioritetlərin tənzimlənməsinə imkan verir.",
      "DM-ATS-630 автоматически переводит нагрузку на резервный источник при пропадании основного питания и возвращает её после восстановления. Контроллер позволяет настраивать задержки, сигнал пуска генератора и приоритеты.",
      "DM-ATS-630 automatically transfers the load to the standby source on mains failure and returns it once restored. The controller lets you set delays, generator start signal and priorities.",
    ),
    applications: L(
      "Xəstəxanalar, məlumat mərkəzləri, yanğın təhlükəsizliyi sistemləri, kritik istehsal xətləri.",
      "Больницы, ЦОД, системы пожарной безопасности, критичные производственные линии.",
      "Hospitals, data centres, fire safety systems, critical production lines.",
    ),
    keyFeatures: [
      L("Mexaniki və elektrik bloklama", "Механическая и электрическая блокировка", "Mechanical and electrical interlock"),
      L("Proqramlaşdırılan kontroller", "Программируемый контроллер", "Programmable controller"),
      L("Əl ilə idarəetmə rejimi", "Ручной режим управления", "Manual override mode"),
    ],
    specs: [
      plain(S.ratedVoltage, "400 V AC"),
      plain(S.ratedCurrent, "630 A"),
      plain(S.shortTime, "36 kA"),
      plain(S.ip, "IP54"),
      plain(S.freq, "50 Hz"),
      plain(S.standard, "IEC 60947-6-1, IEC 61439-2"),
    ],
    powerKva: null,
    voltageKv: 0.4,
    cooling: null,
    phases: 3,
    images: [IMAGES.controlPanel2],
    featured: false,
  },
  {
    slug: "dm-rmu-24",
    model: "DM-RMU-24",
    category: "mv-hv-equipment",
    brand: "demo-brand-beta",
    name: L(
      "DM-RMU-24 halqavari paylayıcı qurğu, 24 kV",
      "Кольцевое распределительное устройство DM-RMU-24, 24 кВ",
      "DM-RMU-24 ring main unit, 24 kV",
    ),
    summary: L(
      "SF6 izolyasiyalı kompakt halqavari paylayıcı qurğu, 630 A, 20 kA.",
      "Компактное кольцевое РУ с элегазовой изоляцией, 630 А, 20 кА.",
      "Compact SF6-insulated ring main unit, 630 A, 20 kA.",
    ),
    description: L(
      "DM-RMU-24 orta gərginlik kabel şəbəkələrində halqavari və radial sxemlər üçün kompakt paylayıcı qurğudur. Yük ayırıcıları və transformatoru qoruyan açar modulları hermetik SF6 çənində yerləşir və xidmət tələb etmir.",
      "DM-RMU-24 — компактное РУ для кольцевых и радиальных схем кабельных сетей среднего напряжения. Выключатели нагрузки и модули защиты трансформатора размещены в герметичном элегазовом баке и не требуют обслуживания.",
      "DM-RMU-24 is a compact switchgear for ring and radial medium voltage cable networks. Load-break switches and transformer protection modules sit in a sealed SF6 tank and are maintenance-free.",
    ),
    applications: L(
      "Şəhər paylayıcı şəbəkələri, KTP, külək və günəş elektrik stansiyaları, sənaye zonaları.",
      "Городские распределительные сети, КТП, ветровые и солнечные электростанции, промышленные зоны.",
      "Urban distribution networks, compact substations, wind and solar plants, industrial parks.",
    ),
    keyFeatures: [
      L("Hermetik, xidmətsiz SF6 çəni", "Герметичный необслуживаемый элегазовый бак", "Sealed, maintenance-free SF6 tank"),
      L("Daxili qövsə davamlılıq IAC AFL 20 kA", "Стойкость к внутренней дуге IAC AFL 20 кА", "Internal arc classification IAC AFL 20 kA"),
      L("Uzaqdan idarəetmə üçün motor intiqalı", "Моторный привод для телеуправления", "Motor operation for remote control"),
    ],
    specs: [
      plain(S.ratedVoltage, "24 kV"),
      plain(S.ratedCurrent, "630 A"),
      plain(S.shortTime, "20 kA / 3 s"),
      plain(S.insulationMedium, "SF6"),
      plain(S.freq, "50 Hz"),
      plain(S.ip, "IP67 / IP2X"),
      plain(S.standard, "IEC 62271-200"),
    ],
    powerKva: null,
    voltageKv: 24,
    cooling: null,
    phases: 3,
    images: [IMAGES.substationFence],
    featured: true,
  },
  {
    slug: "dm-vcb-12",
    model: "DM-VCB-12",
    category: "mv-hv-equipment",
    brand: "demo-brand-gamma",
    name: L(
      "DM-VCB-12 vakuum açarı, 12 kV, 1250 A",
      "Вакуумный выключатель DM-VCB-12, 12 кВ, 1250 А",
      "DM-VCB-12 vacuum circuit breaker, 12 kV, 1250 A",
    ),
    summary: L(
      "Çıxarıla bilən tipli vakuum açarı, 25 kA açma qabiliyyəti.",
      "Выкатной вакуумный выключатель, отключающая способность 25 кА.",
      "Withdrawable vacuum circuit breaker, 25 kA breaking capacity.",
    ),
    description: L(
      "DM-VCB-12 orta gərginlik paylayıcı qurğularında xətlərin, transformatorların və mühərriklərin kommutasiyası və mühafizəsi üçün vakuum açarıdır. Yay intiqalı yüksək kommutasiya resursu təmin edir.",
      "DM-VCB-12 — вакуумный выключатель для коммутации и защиты линий, трансформаторов и двигателей в РУ среднего напряжения. Пружинный привод обеспечивает высокий коммутационный ресурс.",
      "DM-VCB-12 is a vacuum circuit breaker for switching and protecting feeders, transformers and motors in medium voltage switchgear. The spring mechanism provides a long electrical life.",
    ),
    applications: L(
      "6–10 kV KRU kameraları, sənaye yarımstansiyaları, mühərrik qidalandırıcıları.",
      "Ячейки КРУ 6–10 кВ, промышленные подстанции, питание двигателей.",
      "6–10 kV metal-clad switchgear, industrial substations, motor feeders.",
    ),
    keyFeatures: [
      L("30 000 mexaniki əməliyyat resursu", "Механический ресурс 30 000 циклов", "30,000 mechanical operations"),
      L("Çıxarıla bilən araba", "Выкатная тележка", "Withdrawable truck"),
      L("Yay intiqalı, əl və elektrik idarəetmə", "Пружинный привод, ручное и электрическое управление", "Spring mechanism, manual and electrical operation"),
    ],
    specs: [
      plain(S.ratedVoltage, "12 kV"),
      plain(S.ratedCurrent, "1250 A"),
      plain(S.breaking, "25 kA"),
      plain(S.shortTime, "25 kA / 4 s"),
      plain(S.freq, "50 Hz"),
      plain(S.standard, "IEC 62271-100"),
    ],
    powerKva: null,
    voltageKv: 12,
    cooling: null,
    phases: 3,
    images: [IMAGES.switchBox],
    featured: false,
  },
  {
    slug: "dm-xlpe-10-240",
    model: "DM-XLPE 1×240/35-10",
    category: "cables-accessories",
    brand: "demo-brand-alpha",
    name: L(
      "DM-XLPE 1×240 orta gərginlik kabeli, 10 kV",
      "Кабель среднего напряжения DM-XLPE 1×240, 10 кВ",
      "DM-XLPE 1×240 medium voltage cable, 10 kV",
    ),
    summary: L(
      "Tikilmiş polietilen izolyasiyalı, alüminium keçiricili təkdamarlı kabel.",
      "Одножильный кабель с изоляцией из сшитого полиэтилена и алюминиевой жилой.",
      "Single-core XLPE-insulated cable with aluminium conductor.",
    ),
    description: L(
      "DM-XLPE 10 kV şəbəkələrdə enerji ötürülməsi üçün tikilmiş polietilen izolyasiyalı kabeldir. Mis ekran qısa qapanma cərəyanlarının axıdılmasını təmin edir, PE örtük torpaqda çəkilişə uyğundur.",
      "DM-XLPE — кабель с изоляцией из сшитого полиэтилена для передачи энергии в сетях 10 кВ. Медный экран обеспечивает отвод токов КЗ, оболочка из ПЭ подходит для прокладки в земле.",
      "DM-XLPE is an XLPE-insulated cable for power transmission on 10 kV networks. The copper screen carries short-circuit currents and the PE sheath is suitable for direct burial.",
    ),
    applications: L(
      "Torpaqda, kabel kanallarında və estakadalarda çəkiliş; yarımstansiyalar arası xətlər.",
      "Прокладка в земле, кабельных каналах и на эстакадах; линии между подстанциями.",
      "Laying in ground, cable ducts and trays; links between substations.",
    ),
    keyFeatures: [
      L("90 °C uzunmüddətli iş temperaturu", "Длительная рабочая температура 90 °C", "90 °C continuous operating temperature"),
      L("Uzununa su keçirməzlik", "Продольная герметизация", "Longitudinal water tightness"),
      L("Mis ekran 35 mm²", "Медный экран 35 мм²", "35 mm² copper screen"),
    ],
    specs: [
      plain(S.ratedVoltage, "6/10 (12) kV"),
      plain(S.conductor, "Al"),
      plain(S.section, "240 mm²"),
      plain(S.sheath, "PE"),
      plain(S.temp, "−50 … +90 °C"),
      plain(S.standard, "IEC 60502-2"),
    ],
    powerKva: null,
    voltageKv: 10,
    cooling: null,
    phases: 1,
    images: [IMAGES.cableRoll],
    featured: false,
  },
  {
    slug: "dm-hst-10",
    model: "DM-HST-10",
    category: "cables-accessories",
    brand: "demo-brand-beta",
    name: L(
      "DM-HST-10 termoyığılan kabel mufta dəsti, 10 kV",
      "Комплект концевых термоусаживаемых муфт DM-HST-10, 10 кВ",
      "DM-HST-10 heat-shrink cable termination kit, 10 kV",
    ),
    summary: L(
      "XLPE kabellər üçün daxili və xarici quraşdırma son muftası.",
      "Концевая муфта для кабелей с изоляцией из СПЭ, внутренней и наружной установки.",
      "Indoor and outdoor termination for XLPE cables.",
    ),
    description: L(
      "DM-HST-10 təkdamarlı XLPE kabellərin avadanlığa qoşulması üçün termoyığılan son mufta dəstidir. Dəstə gərginlik sahəsini idarə edən borular, izolyasiya boruları, yubkalar və kabel ucluqları daxildir.",
      "DM-HST-10 — комплект термоусаживаемых концевых муфт для подключения одножильных кабелей с изоляцией из СПЭ к оборудованию. В комплект входят трубки управления полем, изоляционные трубки, юбки и наконечники.",
      "DM-HST-10 is a heat-shrink termination kit for connecting single-core XLPE cables to equipment. It includes stress-control tubes, insulating tubes, sheds and lugs.",
    ),
    applications: L(
      "Transformator, paylayıcı qurğu və hava xəttinə kabel qoşulmaları.",
      "Подключение кабеля к трансформатору, РУ и воздушной линии.",
      "Cable connections to transformers, switchgear and overhead lines.",
    ),
    keyFeatures: [
      L("16–300 mm² kəsiklər üçün", "Для сечений 16–300 мм²", "For 16–300 mm² cross-sections"),
      L("UV şüalarına davamlı material", "Материал, стойкий к УФ-излучению", "UV-resistant material"),
      L("Ucluqlarla tam dəst", "Полный комплект с наконечниками", "Complete kit with lugs"),
    ],
    specs: [
      plain(S.ratedVoltage, "12 kV"),
      plain(S.section, "16–300 mm²"),
      plain(S.standard, "IEC 60502-4"),
    ],
    powerKva: null,
    voltageKv: 10,
    cooling: null,
    phases: 1,
    images: [IMAGES.cableCoil],
    featured: false,
  },
  {
    slug: "dm-moa-10",
    model: "DM-MOA-10",
    category: "other-equipment",
    brand: "demo-brand-gamma",
    name: L(
      "DM-MOA-10 metal-oksid ifrat gərginlik məhdudlaşdırıcısı, 10 kV",
      "Ограничитель перенапряжений металлооксидный DM-MOA-10, 10 кВ",
      "DM-MOA-10 metal-oxide surge arrester, 10 kV",
    ),
    summary: L(
      "Polimer gövdəli, 10 kA nominal boşalma cərəyanlı ifrat gərginlik məhdudlaşdırıcısı.",
      "ОПН в полимерном корпусе, номинальный разрядный ток 10 кА.",
      "Polymer-housed surge arrester, 10 kA nominal discharge current.",
    ),
    description: L(
      "DM-MOA-10 transformatorları və paylayıcı qurğuları ildırım və kommutasiya ifrat gərginliklərindən qoruyur. Sink oksid varistorları silikon polimer gövdədə yerləşir.",
      "DM-MOA-10 защищает трансформаторы и распределительные устройства от грозовых и коммутационных перенапряжений. Оксидно-цинковые варисторы размещены в корпусе из кремнийорганического полимера.",
      "DM-MOA-10 protects transformers and switchgear against lightning and switching overvoltages. Zinc-oxide varistors are housed in a silicone polymer body.",
    ),
    applications: L(
      "Hava xətləri, KTP, transformatorların girişləri.",
      "Воздушные линии, КТП, вводы трансформаторов.",
      "Overhead lines, compact substations, transformer terminals.",
    ),
    keyFeatures: [
      L("Silikon polimer gövdə", "Корпус из силиконового полимера", "Silicone polymer housing"),
      L("Partlayışa qarşı təhlükəsiz konstruksiya", "Взрывобезопасная конструкция", "Non-fragmenting design"),
      L("Yüngül çəki", "Малый вес", "Light weight"),
    ],
    specs: [
      plain(S.ratedVoltage, "12 kV"),
      plain(S.mcov, "10.2 kV"),
      plain(S.discharge, "10 kA"),
      plain(S.freq, "50 Hz"),
      plain(S.standard, "IEC 60099-4"),
    ],
    powerKva: null,
    voltageKv: 10,
    cooling: null,
    phases: 1,
    images: [IMAGES.insulators],
    featured: false,
  },
  {
    slug: "dm-pfc-400",
    model: "DM-PFC-400",
    category: "other-equipment",
    brand: "demo-brand-alpha",
    name: L(
      "DM-PFC-400 reaktiv gücün kompensasiyası qurğusu, 400 kvar",
      "Установка компенсации реактивной мощности DM-PFC-400, 400 квар",
      "DM-PFC-400 power factor correction unit, 400 kvar",
    ),
    summary: L(
      "0.4 kV avtomatik kondensator qurğusu, 8 pillə.",
      "Автоматическая конденсаторная установка 0.4 кВ, 8 ступеней.",
      "Automatic 0.4 kV capacitor bank, 8 steps.",
    ),
    description: L(
      "DM-PFC-400 yükün reaktiv gücünü kompensasiya edərək güc əmsalını yüksəldir, itkiləri və şəbəkədən alınan cərəyanı azaldır. Kontroller pillələri cos φ dəyərinə görə avtomatik qoşur.",
      "DM-PFC-400 компенсирует реактивную мощность нагрузки, повышая коэффициент мощности и снижая потери и потребляемый ток. Регулятор автоматически подключает ступени по значению cos φ.",
      "DM-PFC-400 compensates the reactive power of the load, improving power factor and reducing losses and current drawn from the grid. The controller switches steps automatically according to cos φ.",
    ),
    applications: L(
      "Sənaye müəssisələri, nasos stansiyaları, ticarət mərkəzləri.",
      "Промышленные предприятия, насосные станции, торговые центры.",
      "Industrial plants, pumping stations, shopping centres.",
    ),
    keyFeatures: [
      L("8 pilləli avtomatik tənzimləmə", "8-ступенчатое автоматическое регулирование", "8-step automatic regulation"),
      L("Harmoniklərə qarşı drossel opsiyası", "Опция антирезонансных дросселей", "Optional detuning reactors"),
      L("Məcburi ventilyasiya", "Принудительная вентиляция", "Forced ventilation"),
    ],
    specs: [
      plain(S.ratedVoltage, "400 V"),
      plain(S.capacity, "400 kvar"),
      plain(S.steps, "8"),
      plain(S.ip, "IP31"),
      plain(S.freq, "50 Hz"),
      plain(S.standard, "IEC 61921"),
    ],
    powerKva: null,
    voltageKv: 0.4,
    cooling: null,
    phases: 3,
    images: [IMAGES.breakers],
    featured: false,
  },
];

export const seedProjects = [
  {
    slug: "demo-industrial-substation",
    title: L(
      "Nümunə layihə: Sənaye müəssisəsi üçün 10/0.4 kV yarımstansiya",
      "Пример проекта: подстанция 10/0.4 кВ для промышленного предприятия",
      "Sample project: 10/0.4 kV substation for an industrial plant",
    ),
    summary: L(
      "İki transformatorlu yarımstansiya üçün avadanlığın seçimi və təchizatı (nümunə).",
      "Подбор и поставка оборудования для двухтрансформаторной подстанции (пример).",
      "Selection and supply of equipment for a two-transformer substation (example).",
    ),
    description: L(
      "Bu, saytın imkanlarını göstərmək üçün hazırlanmış nümunə layihədir. Real layihələr admin paneldən əlavə edildikdə burada layihənin məqsədi, görülən işlər və nəticələri təsvir olunacaq. Nümunədə iki ədəd 1000 kVA yağlı transformator, 10 kV halqavari paylayıcı qurğu və 0.4 kV əsas paylayıcı lövhədən ibarət yarımstansiya göstərilir.",
      "Это пример проекта, созданный для демонстрации возможностей сайта. Когда реальные проекты будут добавлены через админ-панель, здесь будут описаны цели проекта, выполненные работы и результаты. В примере показана подстанция из двух масляных трансформаторов 1000 кВА, кольцевого РУ 10 кВ и ГРЩ 0.4 кВ.",
      "This is a sample project created to demonstrate the site. When real projects are added in the admin panel, this space will describe the project goals, work performed and results. The example shows a substation with two 1000 kVA oil-immersed transformers, a 10 kV ring main unit and a 0.4 kV main distribution board.",
    ),
    location: L("Nümunə məkan", "Пример местоположения", "Sample location"),
    equipment: [
      L("2 × DM-TMG-1000/10 yağlı transformator", "2 × масляный трансформатор DM-TMG-1000/10", "2 × DM-TMG-1000/10 oil-immersed transformer"),
      L("DM-RMU-24 halqavari paylayıcı qurğu", "Кольцевое РУ DM-RMU-24", "DM-RMU-24 ring main unit"),
      L("DM-MDB-2500 əsas paylayıcı lövhə", "ГРЩ DM-MDB-2500", "DM-MDB-2500 main distribution board"),
    ],
    projectDate: "2025",
    images: [IMAGES.powerStation, IMAGES.substation],
  },
  {
    slug: "demo-commercial-building",
    title: L(
      "Nümunə layihə: Kommersiya binası üçün quru tip transformatorlar",
      "Пример проекта: сухие трансформаторы для коммерческого здания",
      "Sample project: dry-type transformers for a commercial building",
    ),
    summary: L(
      "Bina daxilində yerləşən transformator otağı üçün quru tip transformatorlar (nümunə).",
      "Сухие трансформаторы для встроенной трансформаторной (пример).",
      "Dry-type transformers for an indoor transformer room (example).",
    ),
    description: L(
      "Nümunə layihə: yanğın təhlükəsizliyi tələblərinə görə bina daxilində yağsız transformatorların seçimi. Real məlumatlar admin paneldən daxil edilməlidir.",
      "Пример проекта: подбор сухих трансформаторов для установки внутри здания с учётом требований пожарной безопасности. Реальные данные следует внести через админ-панель.",
      "Sample project: selecting oil-free transformers for installation inside a building to meet fire-safety requirements. Real data should be entered in the admin panel.",
    ),
    location: L("Nümunə məkan", "Пример местоположения", "Sample location"),
    equipment: [
      L("2 × DM-TSL-630/10 quru tip transformator", "2 × сухой трансформатор DM-TSL-630/10", "2 × DM-TSL-630/10 dry-type transformer"),
      L("DM-ATS-630 ATS paneli", "Щит АВР DM-ATS-630", "DM-ATS-630 ATS panel"),
    ],
    projectDate: "2024",
    images: [IMAGES.factoryEquipment],
  },
  {
    slug: "demo-grid-upgrade",
    title: L(
      "Nümunə layihə: 110 kV yarımstansiyanın modernizasiyası",
      "Пример проекта: модернизация подстанции 110 кВ",
      "Sample project: 110 kV substation upgrade",
    ),
    summary: L(
      "Güc transformatoru və ölçü transformatorlarının təchizatı (nümunə).",
      "Поставка силового трансформатора и измерительных трансформаторов (пример).",
      "Supply of a power transformer and instrument transformers (example).",
    ),
    description: L(
      "Nümunə layihə: köhnəlmiş güc transformatorunun yeni 10 MVA transformatorla əvəz edilməsi və ölçü dövrələrinin yenilənməsi. Bu məzmun demodur.",
      "Пример проекта: замена устаревшего силового трансформатора новым трансформатором 10 МВА и обновление измерительных цепей. Этот контент является демонстрационным.",
      "Sample project: replacing an ageing power transformer with a new 10 MVA unit and renewing metering circuits. This content is a demo.",
    ),
    location: L("Nümunə məkan", "Пример местоположения", "Sample location"),
    equipment: [
      L("DM-TDN-10000/110 güc transformatoru", "Силовой трансформатор DM-TDN-10000/110", "DM-TDN-10000/110 power transformer"),
      L("DM-TOL-10 cərəyan transformatorları", "Трансформаторы тока DM-TOL-10", "DM-TOL-10 current transformers"),
      L("DM-NAMI-10 gərginlik transformatoru", "Трансформатор напряжения DM-NAMI-10", "DM-NAMI-10 voltage transformer"),
    ],
    projectDate: "2023",
    images: [IMAGES.substationFence, IMAGES.towers],
  },
];

export const seedBanner = {
  eyebrow: L(
    "Transformatorlar və sənaye elektrik avadanlıqları",
    "Трансформаторы и промышленное электрооборудование",
    "Transformers and industrial electrical equipment",
  ),
  title: L(
    "Etibarlı Enerji Həlləri. Güclü Gələcək.",
    "Надёжные энергетические решения. Сильное будущее.",
    "Reliable Energy Solutions. Powerful Future.",
  ),
  subtitle: L(
    "Sənaye müəssisələri, enerji şirkətləri və tikinti layihələri üçün güc və paylayıcı transformatorların, paylayıcı qurğuların və elektrik avadanlıqlarının təchizatı.",
    "Поставка силовых и распределительных трансформаторов, распределительных устройств и электрооборудования для промышленных предприятий, энергокомпаний и строительных проектов.",
    "Supply of power and distribution transformers, switchgear and electrical equipment for industrial plants, utilities and construction projects.",
  ),
  image: IMAGES.hero,
  primaryLabel: L("Məhsullara bax", "Смотреть продукцию", "View products"),
  primaryHref: "/products",
  secondaryLabel: L("Əlaqə", "Связаться", "Contact us"),
  secondaryHref: "/contact",
};
