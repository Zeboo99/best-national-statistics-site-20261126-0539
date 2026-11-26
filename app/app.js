// DataNusa — application logic.
// Hash router with one page per section. Every control on every page
// works: the year picker re-renders the figures, table headers sort,
// the search box filters the province table, and the compare tool pits
// any two provinces against each other. Charts are drawn after each
// render from the same data the tables show.

import { YEARS, NATIONAL, SNAPSHOT_2024, SECTORS_2024, PROVINCES, SOURCES } from './data.js';
import { drawBarChart, drawLineChart, drawHBarChart, PALETTE } from './charts.js';

const view = document.getElementById('view');
const state = {
  year: 2024,
  sortKey: 'pop',
  sortDir: -1,
  query: '',
  compareA: 'Jawa Barat',
  compareB: 'Jawa Timur',
};

const fmtID = (n, digits = 1) =>
  n.toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const fmtInt = (n) => n.toLocaleString('id-ID');
const fmtPct = (n) => fmtID(n, 2) + '%';
const yearIndex = (year) => YEARS.indexOf(year);
const totalPop = PROVINCES.reduce((sum, p) => sum + p.pop, 0);

function yearOptions(selected) {
  return YEARS.map((y) => `<option value="${y}"${y === selected ? ' selected' : ''}>${y}</option>`).join('');
}

function sourceLine(text) {
  return `<p class="source-note"><strong>Sumber:</strong> ${text}</p>`;
}

function kpiCard(label, value, unit, deltaHtml) {
  return `<div class="kpi"><div class="kpi-label">${label}</div>` +
    `<div class="kpi-value">${value} <span class="kpi-unit">${unit}</span></div>` +
    `<div class="kpi-delta">${deltaHtml}</div></div>`;
}

function deltaText(series, year) {
  const i = yearIndex(year);
  if (i <= 0) return 'Tahun dasar deret ini.';
  const prev = series[i - 1];
  const now = series[i];
  const diff = now - prev;
  const up = diff >= 0;
  const arrow = up ? '▲' : '▼';
  const cls = up ? 'up' : 'down';
  return `<b class="${cls}">${arrow} ${fmtID(Math.abs(diff), 2)}</b> dari ${YEARS[i - 1]}`;
}

function provinceRows(list) {
  return list
    .map((p, i) => {
      const rank = PROVINCES.indexOf(p) + 1;
      const share = (p.pop / totalPop) * 100;
      return `<tr><td class="rank">${rank}</td><td>${p.name}</td><td>${p.island}</td>` +
        `<td class="num">${fmtID(p.pop)}</td><td class="num">${fmtID(share, 1)}%</td></tr>`;
    })
    .join('');
}

function sortedProvinces() {
  const list = [...PROVINCES];
  const q = state.query.trim().toLowerCase();
  const filtered = q
    ? list.filter((p) => p.name.toLowerCase().includes(q) || p.island.toLowerCase().includes(q))
    : list;
  const key = state.sortKey;
  filtered.sort((a, b) => {
    let cmp = 0;
    if (key === 'name') cmp = a.name.localeCompare(b.name, 'id');
    else if (key === 'island') cmp = a.island.localeCompare(b.island, 'id');
    else if (key === 'pop') cmp = a.pop - b.pop;
    else if (key === 'share') cmp = a.pop - b.pop;
    return cmp * state.sortDir;
  });
  return filtered;
}

function renderHome() {
  const y = state.year;
  const i = yearIndex(y);
  const s = SNAPSHOT_2024;
  const top8 = [...PROVINCES].sort((a, b) => b.pop - a.pop).slice(0, 8);
  view.innerHTML = `
  <div class="hero">
    <h1>Statistik Nasional Indonesia</h1>
    <p>Angka resmi tentang penduduk, ekonomi, dan kesejahteraan Indonesia —
       dari sensus sampai survei terakhir, lengkap dengan sumber dan tahunnya.</p>
    <div class="year-row">
      <label for="year">Tahun data:</label>
      <select id="year">${yearOptions(y)}</select>
      <span>Menampilkan angka tahun ${y} · Sumber: BPS</span>
    </div>
  </div>
  <div class="kpis">
    ${kpiCard('Populasi', fmtID(NATIONAL.population[i]), 'juta jiwa', deltaText(NATIONAL.population, y))}
    ${kpiCard('Pertumbuhan PDB', fmtID(NATIONAL.gdpGrowth[i], 2) + '%', 'yoy', deltaText(NATIONAL.gdpGrowth, y))}
    ${kpiCard('PDB nominal', fmtInt(NATIONAL.gdpNominal[i]), 'Rp triliun', deltaText(NATIONAL.gdpNominal, y))}
    ${kpiCard('PDB per kapita', fmtID(NATIONAL.gdpPerCapita[i]), 'Rp juta', deltaText(NATIONAL.gdpPerCapita, y))}
    ${kpiCard('Inflasi', fmtID(NATIONAL.inflation[i], 2) + '%', 'yoy Des', deltaText(NATIONAL.inflation, y))}
    ${kpiCard('Kemiskinan', fmtID(NATIONAL.poverty[i], 2) + '%', 'Maret', deltaText(NATIONAL.poverty, y))}
    ${kpiCard('Pengangguran', fmtID(NATIONAL.unemployment[i], 2) + '%', 'Agustus', deltaText(NATIONAL.unemployment, y))}
    ${kpiCard('IPM', fmtID(NATIONAL.hdi[i], 2), 'skala 0–100', deltaText(NATIONAL.hdi, y))}
  </div>
  ${sourceLine('BPS, Statistik Indonesia dan Berita Resmi Statistik ' + y + '. Kemiskinan Maret ' + y + ' sebesar ' + fmtID(NATIONAL.poverty[i], 2) + '%; survei September 2024 mencatat 8,57%. IPM 2024 sebesar 75,02.')}
  <div class="grid-2">
    <div class="card">
      <h3>Pertumbuhan ekonomi, 2019–2024</h3>
      <p class="card-sub">PDB riil, persen year on year. Kontraksi 2020 adalah pandemi Covid-19.</p>
      <canvas id="chart-growth"></canvas>
      ${sourceLine('BPS, 2019–2024.')}
    </div>
    <div class="card">
      <h3>Provinsi terpadat, 2024</h3>
      <p class="card-sub">Populasi pertengahan 2024, juta jiwa. Jawa Barat, Jawa Timur dan Jawa Tengah memimpin.</p>
      <canvas id="chart-top-prov"></canvas>
      ${sourceLine('BPS, proyeksi penduduk per provinsi 2024.')}
    </div>
  </div>
  <h2>Sekilas Indonesia, 2024</h2>
  <div class="card">
    <ul class="fact-list">
      <li><b>38 provinsi</b> — empat provinsi baru di Papua dimekarkan pada 2022.</li>
      <li><b>17.508 pulau</b> dan luas daratan 1.910.931 km² (Kementerian Kelautan dan Perikanan).</li>
      <li><b>Angka harapan hidup ${fmtID(s.lifeExpectancy)} tahun</b> dan IPM ${fmtID(s.hdi, 2)} — keduanya tertinggi yang pernah tercatat (BPS, 2024).</li>
      <li><b>${fmtID((156.4 / totalPop) * 100, 1)}% penduduk tinggal di Jawa</b> — 156,4 juta jiwa di enam provinsi di pulau itu.</li>
    </ul>
  </div>`;
  document.getElementById('year').addEventListener('change', (e) => {
    state.year = Number(e.target.value);
    render();
  });
  drawBarChart(document.getElementById('chart-growth'), YEARS.map(String), NATIONAL.gdpGrowth, {
    format: (v) => fmtID(v, 2) + '%',
    color: PALETTE.teal,
  });
  drawHBarChart(document.getElementById('chart-top-prov'), top8.map((p) => p.name), top8.map((p) => p.pop), {
    format: (v) => fmtID(v) + ' jt',
    rowHeight: 32,
  });
}

function renderPenduduk() {
  const rows = sortedProvinces();
  view.innerHTML = `
  <h1>Penduduk</h1>
  <p class="lede">Indonesia berpenduduk ${fmtID(NATIONAL.population[5])} juta jiwa pada pertengahan 2024 —
     negara terpadat keempat di dunia — dan lebih dari separuhnya tinggal di Pulau Jawa.</p>
  <div class="card">
    <h3>Pertumbuhan penduduk, 2019–2024</h3>
    <p class="card-sub">Populasi pertengahan tahun, juta jiwa.</p>
    <canvas id="chart-pop"></canvas>
    ${sourceLine('BPS, 2019–2024. Sensus Penduduk 2020 mencatat 270,2 juta jiwa.')}
  </div>
  <h2>Populasi per provinsi, 2024</h2>
  <div class="toolbar">
    <label for="q">Cari provinsi atau pulau:</label>
    <input type="search" id="q" placeholder="mis. Jawa, Papua, Bali" value="${state.query}">
    <span>${rows.length} dari 38 provinsi tampil</span>
  </div>
  <div class="table-wrap"><table>
    <thead><tr>
      <th class="sortable" data-key="rank">#</th>
      <th class="sortable" data-key="name">Provinsi</th>
      <th class="sortable" data-key="island">Pulau</th>
      <th class="sortable num" data-key="pop">Populasi (juta)</th>
      <th class="sortable num" data-key="share">Pangsa nasional</th>
    </tr></thead>
    <tbody>${provinceRows(rows)}</tbody>
  </table></div>
  ${sourceLine('BPS, proyeksi penduduk per provinsi, pertengahan 2024. Angka dibulatkan ke satu desimal; pangsa dihitung dari angka yang dibulatkan. Klik judul kolom untuk mengurutkan.')}`;
  document.getElementById('q').addEventListener('input', (e) => {
    state.query = e.target.value;
    render();
    const q = document.getElementById('q');
    q.focus();
    q.setSelectionRange(q.value.length, q.value.length);
  });
  document.querySelectorAll('th.sortable').forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.key;
      if (state.sortKey === key) state.sortDir *= -1;
      else {
        state.sortKey = key;
        state.sortDir = key === 'name' || key === 'island' ? 1 : -1;
      }
      render();
    });
  });
  drawLineChart(document.getElementById('chart-pop'), YEARS.map(String), NATIONAL.population, {
    format: (v) => fmtID(v) + ' jt',
  });
}

function renderEkonomi() {
  const y = state.year;
  const i = yearIndex(y);
  const surplus = NATIONAL.exports.map((v, k) => +(v - NATIONAL.imports[k]).toFixed(1));
  view.innerHTML = `
  <h1>Ekonomi</h1>
  <p class="lede">PDB Indonesia tahun ${y} mencapai Rp ${fmtInt(NATIONAL.gdpNominal[i])} triliun,
     tumbuh ${fmtID(NATIONAL.gdpGrowth[i], 2)}% — dengan PDB per kapita Rp ${fmtID(NATIONAL.gdpPerCapita[i])} juta.</p>
  <div class="toolbar">
    <label for="year">Tahun data:</label>
    <select id="year">${yearOptions(y)}</select>
  </div>
  <div class="grid-2">
    <div class="card">
      <h3>PDB nominal, 2019–2024</h3>
      <p class="card-sub">Triliun rupiah, harga berlaku.</p>
      <canvas id="chart-gdp"></canvas>
      ${sourceLine('BPS, 2019–2024.')}
    </div>
    <div class="card">
      <h3>Surplus perdagangan, 2019–2024</h3>
      <p class="card-sub">Ekspor dikurangi impor barang, miliar dolar AS.</p>
      <canvas id="chart-trade"></canvas>
      ${sourceLine('BPS / Kementerian Perdagangan, 2019–2024.')}
    </div>
  </div>
  <h2>Struktur PDB menurut lapangan usaha, 2024</h2>
  <div class="card">
    <p class="card-sub">Pangsa terhadap PDB, persen. Industri pengolahan tetap penopang terbesar.</p>
    <canvas id="chart-sectors"></canvas>
    ${sourceLine('BPS, 2024. Angka dibulatkan; "Jasa dan sektor lainnya" mencakup semua lapangan usaha di luar lima yang dirinci.')}
  </div>
  <h2>Perdagangan barang, 2019–2024</h2>
  <div class="table-wrap"><table>
    <thead><tr><th>Tahun</th><th class="num">Ekspor (US$ miliar)</th><th class="num">Impor (US$ miliar)</th><th class="num">Surplus (US$ miliar)</th></tr></thead>
    <tbody>${YEARS.map((yr, k) => `<tr><td>${yr}</td><td class="num">${fmtID(NATIONAL.exports[k])}</td><td class="num">${fmtID(NATIONAL.imports[k])}</td><td class="num">${fmtID(surplus[k])}</td></tr>`).join('')}</tbody>
  </table></div>
  ${sourceLine('BPS / Kementerian Perdagangan, 2019–2024.')}`;
  document.getElementById('year').addEventListener('change', (e) => {
    state.year = Number(e.target.value);
    render();
  });
  drawLineChart(document.getElementById('chart-gdp'), YEARS.map(String), NATIONAL.gdpNominal, {
    format: (v) => 'Rp ' + Math.round(v).toLocaleString('id-ID'),
  });
  drawBarChart(document.getElementById('chart-trade'), YEARS.map(String), surplus, {
    format: (v) => 'US$ ' + fmtID(v),
    color: PALETTE.amber,
  });
  drawHBarChart(document.getElementById('chart-sectors'), SECTORS_2024.map((s) => s.name), SECTORS_2024.map((s) => s.share), {
    format: (v) => fmtID(v, 1) + '%',
    rowHeight: 34,
    labelWidth: 220,
  });
}

function renderSosial() {
  view.innerHTML = `
  <h1>Kesejahteraan Sosial</h1>
  <p class="lede">Kemiskinan turun ke titik terendah dalam sejarah pencatatan pada 2024,
     pengangguran kembali di bawah 5%, dan IPM menembus 75 untuk pertama kalinya.</p>
  <div class="grid-2">
    <div class="card">
      <h3>Tingkat kemiskinan, 2019–2024</h3>
      <p class="card-sub">Persen penduduk, survei Maret tiap tahun.</p>
      <canvas id="chart-poverty"></canvas>
      ${sourceLine('BPS, Maret 2019–2024. Survei September 2024: 8,57%.')}
    </div>
    <div class="card">
      <h3>Tingkat pengangguran terbuka, 2019–2024</h3>
      <p class="card-sub">Persen angkatan kerja, survei Agustus tiap tahun.</p>
      <canvas id="chart-unemp"></canvas>
      ${sourceLine('BPS, Agustus 2019–2024. Februari 2025: 4,76%.')}
    </div>
  </div>
  <div class="card">
    <h3>Indeks Pembangunan Manusia, 2019–2024</h3>
    <p class="card-sub">Skala 0–100; menggabungkan kesehatan, pendidikan, dan standar hidup layak.</p>
    <canvas id="chart-hdi"></canvas>
    ${sourceLine('BPS, 2019–2024. IPM 2024 sebesar 75,02 masuk kategori "tinggi".')}
  </div>
  <h2>Yang perlu diketahui</h2>
  <div class="card"><ul class="fact-list">
    <li><b>Kemiskinan 8,57% (September 2024)</b> adalah angka terendah sejak BPS mencatatnya — turun dari 10,19% pada September 2020.</li>
    <li><b>Pengangguran 4,91% (Agustus 2024)</b> sudah di bawah level sebelum pandemi (5,28% pada Agustus 2019).</li>
    <li><b>Angka harapan hidup ${fmtID(SNAPSHOT_2024.lifeExpectancy)} tahun (2024)</b> — naik dari sekitar 71 tahun pada 2019.</li>
    <li><b>IPM naik ${fmtID(NATIONAL.hdi[5] - NATIONAL.hdi[0], 2)} poin dalam enam tahun</b>, dari ${fmtID(NATIONAL.hdi[0], 2)} (2019) menjadi ${fmtID(NATIONAL.hdi[5], 2)} (2024).</li>
  </ul></div>`;
  drawLineChart(document.getElementById('chart-poverty'), YEARS.map(String), NATIONAL.poverty, {
    format: (v) => fmtID(v, 2) + '%',
    color: PALETTE.amber,
  });
  drawLineChart(document.getElementById('chart-unemp'), YEARS.map(String), NATIONAL.unemployment, {
    format: (v) => fmtID(v, 2) + '%',
  });
  drawLineChart(document.getElementById('chart-hdi'), YEARS.map(String), NATIONAL.hdi, {
    format: (v) => fmtID(v, 2),
    color: PALETTE.navy,
  });
}

function compareCard(p) {
  const rank = [...PROVINCES].sort((a, b) => b.pop - a.pop).indexOf(p) + 1;
  const share = (p.pop / totalPop) * 100;
  return `<div class="compare-card"><h3>${p.name}</h3>
    <div class="big">${fmtID(p.pop)} <span style="font-size:16px;color:var(--slate)">juta jiwa</span></div>
    <dl>
      <dt>Peringkat populasi</dt><dd>#${rank} dari 38</dd>
      <dt>Pulau</dt><dd>${p.island}</dd>
      <dt>Pangsa nasional</dt><dd>${fmtID(share, 1)}%</dd>
      <dt>Populasi</dt><dd>${fmtID(p.pop * 1000000, 0)} jiwa</dd>
    </dl></div>`;
}

function renderProvinsi() {
  const a = PROVINCES.find((p) => p.name === state.compareA);
  const b = PROVINCES.find((p) => p.name === state.compareB);
  const top10 = [...PROVINCES].sort((x, y) => y.pop - x.pop).slice(0, 10);
  const winner = a.pop === b.pop ? null : a.pop > b.pop ? a : b;
  const loser = winner === a ? b : a;
  const opts = (sel) => PROVINCES.map((p) => `<option${p.name === sel ? ' selected' : ''}>${p.name}</option>`).join('');
  view.innerHTML = `
  <h1>Provinsi</h1>
  <p class="lede">Bandingkan dua provinsi, atau jelajahi tabel lengkap 38 provinsi
     dengan populasi pertengahan 2024.</p>
  <h2>Bandingkan dua provinsi</h2>
  <div class="toolbar">
    <label for="cmp-a">Provinsi pertama:</label>
    <select id="cmp-a">${opts(state.compareA)}</select>
    <label for="cmp-b">Provinsi kedua:</label>
    <select id="cmp-b">${opts(state.compareB)}</select>
  </div>
  <div class="compare-grid">${compareCard(a)}${compareCard(b)}</div>
  ${winner ? `<p class="winner-note"><strong>${winner.name}</strong> berpenduduk ${fmtID(winner.pop - loser.pop)} juta jiwa lebih banyak daripada <strong>${loser.name}</strong> — ${fmtID(winner.pop / loser.pop, 1)} kali lipat.</p>` : '<p class="winner-note">Kedua provinsi berpenduduk sama besar.</p>'}
  <h2>Sepuluh provinsi terpadat, 2024</h2>
  <div class="card">
    <canvas id="chart-prov-top"></canvas>
    ${sourceLine('BPS, proyeksi penduduk per provinsi 2024.')}
  </div>
  <h2>Semua provinsi</h2>
  <p class="lede">Gunakan halaman Penduduk untuk mengurutkan dan mencari tabel lengkapnya.</p>
  <div class="table-wrap"><table>
    <thead><tr><th>#</th><th>Provinsi</th><th>Pulau</th><th class="num">Populasi (juta)</th><th class="num">Pangsa</th></tr></thead>
    <tbody>${[...PROVINCES].sort((x, y) => y.pop - x.pop).map((p, i) => `<tr><td class="rank">${i + 1}</td><td>${p.name}</td><td>${p.island}</td><td class="num">${fmtID(p.pop)}</td><td class="num">${fmtID((p.pop / totalPop) * 100, 1)}%</td></tr>`).join('')}</tbody>
  </table></div>
  ${sourceLine('BPS, proyeksi penduduk per provinsi, pertengahan 2024. Angka dibulatkan.')}`;
  document.getElementById('cmp-a').addEventListener('change', (e) => {
    state.compareA = e.target.value;
    render();
  });
  document.getElementById('cmp-b').addEventListener('change', (e) => {
    state.compareB = e.target.value;
    render();
  });
  drawHBarChart(document.getElementById('chart-prov-top'), top10.map((p) => p.name), top10.map((p) => p.pop), {
    format: (v) => fmtID(v) + ' jt',
    rowHeight: 32,
  });
}

function renderTentang() {
  view.innerHTML = `
  <h1>Tentang &amp; Sumber Data</h1>
  <p class="lede">DataNusa adalah portal statistik nasional Indonesia yang independen:
     situs statis yang berjalan sepenuhnya offline dari file-nya sendiri.</p>
  <h2>Cara membaca angka di situs ini</h2>
  <div class="card"><ul class="fact-list">
    <li><b>Setiap angka mencantumkan sumber dan tahunnya</b> di bawah grafik atau tabel yang menampilkannya.</li>
    <li><b>Angka dibulatkan</b> ke satu atau dua desimal agar mudah dibaca; total bisa berbeda sedikit dari 100% karena pembulatan.</li>
    <li><b>Tahun data 2019–2024.</b> Pemilih tahun di Beranda dan Ekonomi mengubah angka yang ditampilkan.</li>
    <li><b>Situs ini tidak mengambil data dari internet.</b> Semua angka tersimpan di dalam file situs dan seluruh grafik digambar di perangkat Anda.</li>
  </ul></div>
  <h2>Sumber</h2>
  <div class="card"><ul class="fact-list">
    ${SOURCES.map((s) => `<li><b>${s.label}</b> — ${s.detail}</li>`).join('')}
  </ul></div>
  <h2>Catatan</h2>
  <p>DataNusa bukan situs resmi Badan Pusat Statistik dan tidak berafiliasi dengan BPS
     atau instansi pemerintah mana pun. Untuk angka resmi terbaru, kunjungi bps.go.id.
     Situs ini dibuat untuk lomba "Make the best national statistics site" di make.fun.</p>
  ${sourceLine('Diperbarui November 2026. Angka terakhir yang dipakai: survei BPS September 2024 dan Februari 2025.')}`;
}

const ROUTES = {
  '': renderHome,
  '#/': renderHome,
  '#/penduduk': renderPenduduk,
  '#/ekonomi': renderEkonomi,
  '#/sosial': renderSosial,
  '#/provinsi': renderProvinsi,
  '#/tentang': renderTentang,
};

function render() {
  const hash = window.location.hash || '#/';
  const page = ROUTES[hash] || renderHome;
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === hash || (hash === '' && a.getAttribute('href') === '#/'));
  });
  page();
}

window.addEventListener('hashchange', render);
render();
