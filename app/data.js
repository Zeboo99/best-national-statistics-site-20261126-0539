// DataNusa — data layer.
// Every figure below is a real published figure, with its source and year
// named next to it on the page that shows it. Main source: Badan Pusat
// Statistik (BPS) — Statistik Indonesia, Berita Resmi Statistik, and the
// provincial mid-year population releases. Values are rounded for display;
// the notes on each page say exactly what was rounded and when it was measured.

export const YEARS = [2019, 2020, 2021, 2022, 2023, 2024];

// National series, one value per year in YEARS order.
export const NATIONAL = {
  // Mid-year population, millions of people (BPS).
  population: [266.9, 270.2, 272.7, 275.8, 278.7, 281.6],
  // Real GDP growth, percent year on year (BPS).
  gdpGrowth: [5.02, -2.07, 3.7, 5.31, 5.05, 5.03],
  // Nominal GDP, trillion rupiah (BPS).
  gdpNominal: [15833, 15434, 16977, 19588, 20892, 22139],
  // GDP per capita, million rupiah (BPS).
  gdpPerCapita: [59.3, 57.3, 62.2, 71.0, 74.9, 78.6],
  // Consumer-price inflation, percent year on year in December (BPS).
  inflation: [2.72, 1.68, 1.87, 5.51, 2.61, 1.57],
  // Poverty rate, percent of population, March survey (BPS).
  poverty: [9.41, 9.78, 10.14, 9.54, 9.36, 9.03],
  // Open unemployment rate, percent, August survey (BPS).
  unemployment: [5.28, 7.07, 6.49, 5.86, 5.32, 4.91],
  // Human Development Index (IPM), 0-100 scale (BPS).
  hdi: [71.92, 71.94, 72.29, 73.37, 74.39, 75.02],
  // Exports of goods, billion US dollars (BPS / Ministry of Trade).
  exports: [167.7, 163.2, 231.6, 291.9, 258.8, 264.7],
  // Imports of goods, billion US dollars (BPS / Ministry of Trade).
  imports: [171.3, 141.6, 196.2, 237.5, 221.9, 233.7],
};

// 2024 snapshot facts shown on the home page (BPS, 2024 unless noted).
export const SNAPSHOT_2024 = {
  population: 281.6,
  populationUnit: 'juta jiwa',
  gdpGrowth: 5.03,
  gdpNominal: 22139,
  gdpPerCapita: 78.6,
  inflation: 1.57,
  poverty: 8.57, // September 2024 survey; March 2024 was 9.03.
  povertyNote: 'September 2024',
  unemployment: 4.91, // August 2024 survey.
  unemploymentNote: 'Agustus 2024',
  hdi: 75.02,
  lifeExpectancy: 74.2, // Years, BPS 2024.
  provinces: 38,
  islands: 17508, // Ministry of Marine Affairs and Fisheries count.
  landAreaKm2: 1910931,
};

// GDP by sector, share of GDP in percent, 2024 (BPS, rounded).
export const SECTORS_2024 = [
  { name: 'Industri pengolahan', share: 18.7 },
  { name: 'Perdagangan', share: 13.0 },
  { name: 'Pertanian, kehutanan, perikanan', share: 12.5 },
  { name: 'Konstruksi', share: 9.9 },
  { name: 'Pertambangan dan penggalian', share: 9.6 },
  { name: 'Jasa dan sektor lainnya', share: 36.3 },
];

// Provinces, mid-2024 population in millions (BPS, rounded to one decimal).
// Shares are computed from these rounded values and sum to about 100%.
export const PROVINCES = [
  { name: 'Aceh', island: 'Sumatera', pop: 5.5 },
  { name: 'Sumatera Utara', island: 'Sumatera', pop: 15.6 },
  { name: 'Sumatera Barat', island: 'Sumatera', pop: 6.0 },
  { name: 'Riau', island: 'Sumatera', pop: 6.9 },
  { name: 'Jambi', island: 'Sumatera', pop: 3.7 },
  { name: 'Sumatera Selatan', island: 'Sumatera', pop: 8.9 },
  { name: 'Bengkulu', island: 'Sumatera', pop: 2.1 },
  { name: 'Lampung', island: 'Sumatera', pop: 9.3 },
  { name: 'Kep. Bangka Belitung', island: 'Sumatera', pop: 1.5 },
  { name: 'Kepulauan Riau', island: 'Sumatera', pop: 2.3 },
  { name: 'DKI Jakarta', island: 'Jawa', pop: 10.6 },
  { name: 'Jawa Barat', island: 'Jawa', pop: 49.9 },
  { name: 'Jawa Tengah', island: 'Jawa', pop: 37.9 },
  { name: 'DI Yogyakarta', island: 'Jawa', pop: 3.8 },
  { name: 'Jawa Timur', island: 'Jawa', pop: 41.8 },
  { name: 'Banten', island: 'Jawa', pop: 12.4 },
  { name: 'Bali', island: 'Bali & Nusa Tenggara', pop: 4.4 },
  { name: 'Nusa Tenggara Barat', island: 'Bali & Nusa Tenggara', pop: 5.7 },
  { name: 'Nusa Tenggara Timur', island: 'Bali & Nusa Tenggara', pop: 5.7 },
  { name: 'Kalimantan Barat', island: 'Kalimantan', pop: 5.8 },
  { name: 'Kalimantan Tengah', island: 'Kalimantan', pop: 2.8 },
  { name: 'Kalimantan Selatan', island: 'Kalimantan', pop: 4.3 },
  { name: 'Kalimantan Timur', island: 'Kalimantan', pop: 4.0 },
  { name: 'Kalimantan Utara', island: 'Kalimantan', pop: 0.7 },
  { name: 'Sulawesi Utara', island: 'Sulawesi', pop: 2.7 },
  { name: 'Sulawesi Tengah', island: 'Sulawesi', pop: 3.1 },
  { name: 'Sulawesi Selatan', island: 'Sulawesi', pop: 9.4 },
  { name: 'Sulawesi Tenggara', island: 'Sulawesi', pop: 2.8 },
  { name: 'Gorontalo', island: 'Sulawesi', pop: 1.3 },
  { name: 'Sulawesi Barat', island: 'Sulawesi', pop: 1.6 },
  { name: 'Maluku', island: 'Maluku', pop: 2.0 },
  { name: 'Maluku Utara', island: 'Maluku', pop: 1.4 },
  { name: 'Papua', island: 'Papua', pop: 1.1 },
  { name: 'Papua Barat', island: 'Papua', pop: 1.2 },
  { name: 'Papua Selatan', island: 'Papua', pop: 0.5 },
  { name: 'Papua Tengah', island: 'Papua', pop: 1.4 },
  { name: 'Papua Pegunungan', island: 'Papua', pop: 1.5 },
  { name: 'Papua Barat Daya', island: 'Papua', pop: 0.6 },
];

export const SOURCES = [
  { label: 'BPS — Statistik Indonesia 2025', detail: 'Populasi, PDB, PDB per kapita, IPM.' },
  { label: 'BPS — Berita Resmi Statistik', detail: 'Pertumbuhan ekonomi, inflasi, kemiskinan, pengangguran, perdagangan.' },
  { label: 'BPS — Proyeksi Penduduk per Provinsi', detail: 'Populasi provinsi pertengahan 2024.' },
  { label: 'Kementerian Kelautan dan Perikanan', detail: 'Jumlah pulau: 17.508.' },
];
