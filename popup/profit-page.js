async function renderProfitTable() {
  const records = await Storage.getProfitRecords();
  const totals = await Storage.getTotals();
  const tbody = document.getElementById('profit-tbody');

  const MIN_ROWS = 10;

  let rows = records.map(r => `
    <tr data-record-id="${r.id}">
      <td>${r.cropName}</td>
      <td>${r.quantity}</td>
      <td class="cost">${r.cost > 0 ? '-' + r.cost : '0'}</td>
      <td class="revenue">+${r.revenue}</td>
    </tr>
  `).join('');

  const emptyCount = Math.max(0, MIN_ROWS - records.length);
  for (let i = 0; i < emptyCount; i++) {
    rows += '<tr class="empty-row"><td colspan="4">&nbsp;</td></tr>';
  }

  tbody.innerHTML = rows;

  // Toplamlar
  document.getElementById('total-cost').textContent = `-${totals.totalCost} sanil`;
  document.getElementById('total-revenue').textContent = `+${totals.totalRevenue} sanil`;

  const net = totals.totalRevenue - totals.totalCost;
  const netEl = document.getElementById('net-profit');
  netEl.textContent = `${net >= 0 ? '+' : ''}${net} sanil`;
  netEl.classList.toggle('negative', net < 0);
}

function setupProfitActions() {
  // Export CSV
  document.getElementById('btn-export').addEventListener('click', async () => {
    const records = await Storage.getProfitRecords();
    const totals = await Storage.getTotals();

    let csv = 'Urun,Adet,Maliyet,Satis,OncekiHasat,Tarih\n';
    records.forEach(r => {
      const date = new Date(r.timestamp).toLocaleString('tr-TR');
      csv += `${r.cropName},${r.quantity},${r.cost},${r.revenue},${r.fromPreviousHarvest},${date}\n`;
    });
    csv += `\nToplam Gider,${totals.totalCost}\n`;
    csv += `Toplam Gelir,${totals.totalRevenue}\n`;
    csv += `Net Kar,${totals.totalRevenue - totals.totalCost}\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sanalika_ciftlik_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import CSV
  document.getElementById('btn-import').addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const text = await file.text();
      const lines = text.trim().split('\n');

      // Başlık satırını atla
      const records = [];
      let totalCost = 0;
      let totalRevenue = 0;

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('Toplam') || line.startsWith('Net')) continue;

        const parts = line.split(',');
        if (parts.length < 4) continue;

        const record = {
          id: `profit_import_${Date.now()}_${i}`,
          cropId: parts[0].toLowerCase().replace(/[^a-z]/g, ''),
          cropName: parts[0],
          quantity: parseInt(parts[1]) || 0,
          cost: parseInt(parts[2]) || 0,
          revenue: parseInt(parts[3]) || 0,
          fromPreviousHarvest: parts[4] === 'true',
          timestamp: Date.now()
        };

        totalCost += record.cost;
        totalRevenue += record.revenue;
        records.push(record);
      }

      // Mevcut kayıtlara ekle
      const existing = await Storage.getProfitRecords();
      await Storage.saveProfitRecords([...existing, ...records]);

      const totals = await Storage.getTotals();
      totals.totalCost += totalCost;
      totals.totalRevenue += totalRevenue;
      await Storage.saveTotals(totals);

      renderProfitTable();
    });
    input.click();
  });

  // Çöp butonu
  document.getElementById('btn-trash').addEventListener('click', () => {
    document.getElementById('trash-modal').classList.remove('hidden');
  });

  // Çöp modalı - Evet (toplamı da sil)
  document.getElementById('btn-trash-yes').addEventListener('click', async () => {
    await Storage.saveProfitRecords([]);
    await Storage.saveTotals({ totalCost: 0, totalRevenue: 0 });
    document.getElementById('trash-modal').classList.add('hidden');
    renderProfitTable();
  });

  // Çöp modalı - Hayır (sadece tabloyu sil, toplamları koru)
  document.getElementById('btn-trash-no').addEventListener('click', async () => {
    await Storage.saveProfitRecords([]);
    document.getElementById('trash-modal').classList.add('hidden');
    renderProfitTable();
  });
}

function setupEditModal() {
  const modal = document.getElementById('edit-modal');
  const titleEl = document.getElementById('edit-modal-title');
  const qtyInput = document.getElementById('edit-quantity-input');
  const costInput = document.getElementById('edit-cost-input');
  const revenueInput = document.getElementById('edit-revenue-input');
  let editingId = null;

  // Event delegation — satır tıklaması
  document.getElementById('profit-tbody').addEventListener('click', async (e) => {
    const row = e.target.closest('tr[data-record-id]');
    if (!row) return;

    editingId = row.dataset.recordId;
    const records = await Storage.getProfitRecords();
    const record = records.find(r => r.id === editingId);
    if (!record) return;

    titleEl.textContent = `${record.cropName} Düzenle`;
    qtyInput.value = record.quantity;
    costInput.value = record.cost;
    revenueInput.value = record.revenue;
    modal.classList.remove('hidden');
  });

  // Recalculate helper
  async function recalcTotals(records) {
    const totals = records.reduce((acc, r) => {
      acc.totalCost += r.cost;
      acc.totalRevenue += r.revenue;
      return acc;
    }, { totalCost: 0, totalRevenue: 0 });
    await Storage.saveTotals(totals);
  }

  // Kaydet
  document.getElementById('btn-edit-save').addEventListener('click', async () => {
    if (!editingId) return;
    const records = await Storage.getProfitRecords();
    const idx = records.findIndex(r => r.id === editingId);
    if (idx === -1) return;

    records[idx].quantity = parseInt(qtyInput.value) || 0;
    records[idx].cost = parseInt(costInput.value) || 0;
    records[idx].revenue = parseInt(revenueInput.value) || 0;

    await Storage.saveProfitRecords(records);
    await recalcTotals(records);
    modal.classList.add('hidden');
    editingId = null;
    renderProfitTable();
  });

  // Sil
  document.getElementById('btn-edit-delete').addEventListener('click', async () => {
    if (!editingId) return;
    let records = await Storage.getProfitRecords();
    records = records.filter(r => r.id !== editingId);

    await Storage.saveProfitRecords(records);
    await recalcTotals(records);
    modal.classList.add('hidden');
    editingId = null;
    renderProfitTable();
  });

  // İptal
  document.getElementById('btn-edit-cancel').addEventListener('click', () => {
    modal.classList.add('hidden');
    editingId = null;
  });

  // Backdrop tıklama
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
      editingId = null;
    }
  });
}

async function initProfitPage() {
  await renderProfitTable();
  setupProfitActions();
  setupEditModal();
}
