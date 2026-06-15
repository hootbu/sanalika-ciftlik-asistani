async function renderStats() {
  const records = await Storage.getProfitRecords();
  const summaryEl = document.getElementById('stats-summary');
  const chartEl = document.getElementById('stats-chart');

  if (records.length === 0) {
    summaryEl.innerHTML = '<div class="stat-empty">Henüz kayıt yok.</div>';
    chartEl.innerHTML = '';
    return;
  }

  // İstatistikleri hesapla
  const totalHarvest = records.length;

  // Ürün bazlı toplam ekim adedi
  const cropCounts = {};
  // Ürün bazlı kâr
  const cropProfits = {};

  records.forEach(r => {
    const name = r.cropName;
    cropCounts[name] = (cropCounts[name] || 0) + r.quantity;
    cropProfits[name] = (cropProfits[name] || 0) + (r.revenue - r.cost);
  });

  // En çok ekilen
  const mostPlanted = Object.entries(cropCounts)
    .sort((a, b) => b[1] - a[1])[0];

  // En kârlı
  const mostProfitable = Object.entries(cropProfits)
    .sort((a, b) => b[1] - a[1])[0];

  // Özet render
  summaryEl.innerHTML = `
    <div class="stat-item">
      <span class="stat-label">Toplam Hasat:</span>
      <span class="stat-value">${totalHarvest} kez</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">En Çok Ekilen:</span>
      <span class="stat-value">${mostPlanted[0]} (${mostPlanted[1]} adet)</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">En Kârlı Ürün:</span>
      <span class="stat-value ${mostProfitable[1] >= 0 ? 'profit-positive' : 'profit-negative'}">${mostProfitable[0]} (${mostProfitable[1] >= 0 ? '+' : ''}${mostProfitable[1]} sanil)</span>
    </div>
  `;

  // Bar chart render
  renderBarChart(cropProfits, chartEl);
}

function renderBarChart(data, container) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const maxAbs = Math.max(...entries.map(([, v]) => Math.abs(v)), 1);

  let html = '';
  entries.forEach(([name, value]) => {
    const pct = Math.round((Math.abs(value) / maxAbs) * 100);
    const barWidth = Math.max(pct, 4); // minimum görünürlük
    const isPositive = value >= 0;
    const colorClass = isPositive ? 'bar-positive' : 'bar-negative';
    const sign = isPositive ? '+' : '';

    html += `
      <div class="bar-row">
        <span class="bar-label">${name}</span>
        <div class="bar-track">
          <div class="bar-fill ${colorClass}" style="width: ${barWidth}%"></div>
        </div>
        <span class="bar-value ${colorClass}">${sign}${value}</span>
      </div>
    `;
  });

  container.innerHTML = html;
}
