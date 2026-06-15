let cropsData = [];
let countPerCrop = {}; // UI'da gösterilen sayaç (gerçek alarm ile karıştırılmaz)

async function loadCrops() {
  const response = await fetch(chrome.runtime.getURL('data/crops.json'));
  const data = await response.json();
  cropsData = data.crops;
  countPerCrop = {};
  cropsData.forEach(c => countPerCrop[c.id] = 0);
}

function formatGrowTime(minutes) {
  if (minutes >= 60) {
    const hours = minutes / 60;
    return `${hours} sa`;
  }
  return `${minutes} dk`;
}

function renderCropGrid() {
  const grid = document.getElementById('crop-grid');
  grid.innerHTML = '';

  cropsData.forEach(crop => {
    const card = document.createElement('div');
    card.className = 'crop-card';

    // Görsel: dosya varsa img, yoksa placeholder
    const imgHtml = crop.image
      ? `<img class="crop-img" src="${chrome.runtime.getURL(crop.image)}" alt="${crop.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="crop-img-placeholder" style="display:none">🌱</div>`
      : `<div class="crop-img-placeholder">🌱</div>`;

    card.innerHTML = `
      ${imgHtml}
      <div class="crop-name">${crop.name}</div>
      <div class="crop-time">${formatGrowTime(crop.growTimeMinutes)}</div>
      <div class="crop-controls">
        <button class="crop-btn" data-action="remove" data-crop-id="${crop.id}">-</button>
        <span class="crop-count" id="count-${crop.id}">${countPerCrop[crop.id]}</span>
        <button class="crop-btn" data-action="add" data-crop-id="${crop.id}">+</button>
      </div>
    `;
    grid.appendChild(card);
  });

  // Event delegation
  grid.addEventListener('click', handleCropClick);
}

async function handleCropClick(e) {
  const btn = e.target.closest('.crop-btn');
  if (!btn) return;

  const cropId = btn.dataset.cropId;
  const action = btn.dataset.action;
  const crop = cropsData.find(c => c.id === cropId);
  if (!crop) return;

  if (action === 'add') {
    countPerCrop[cropId]++;
    document.getElementById(`count-${cropId}`).textContent = countPerCrop[cropId];
    await AlarmManager.addCrop(crop);
  } else if (action === 'remove') {
    const result = await AlarmManager.removeCrop(cropId);
    if (result) {
      countPerCrop[cropId] = Math.max(0, countPerCrop[cropId] - 1);
      document.getElementById(`count-${cropId}`).textContent = countPerCrop[cropId];
    }
  }
}

// Alarm listesi render
let timerInterval = null;

async function renderAlarmList() {
  const list = document.getElementById('alarm-list');
  const alarms = await Storage.getAlarms();

  if (alarms.length === 0) {
    list.innerHTML = '<div class="empty-state">Henüz alarm yok. Yukarıdan tohum ekle!</div>';
    return;
  }

  // Sıralama: tamamlanmayanlar önce (kalan süreye göre), sonra tamamlananlar
  const sorted = [...alarms].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const endA = a.createdAt + a.durationMinutes * 60000;
    const endB = b.createdAt + b.durationMinutes * 60000;
    return endA - endB;
  });

  list.innerHTML = sorted.map(alarm => {
    const crop = cropsData.find(c => c.id === alarm.cropId);
    const imgHtml = crop && crop.image
      ? `<img class="alarm-item-img" src="${chrome.runtime.getURL(crop.image)}" alt="${alarm.cropName}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="alarm-item-img-placeholder" style="display:none">🌱</div>`
      : `<div class="alarm-item-img-placeholder">🌱</div>`;

    if (alarm.completed) {
      return `
        <div class="alarm-item completed">
          ${imgHtml}
          <div class="alarm-item-info">
            <span class="alarm-item-name">${alarm.cropName}</span>
            <span class="alarm-item-count">x${alarm.count}</span>
          </div>
          <span class="alarm-item-time done">Tamamlandı</span>
          <button class="alarm-complete-btn" data-alarm-id="${alarm.alarmId}">✓</button>
        </div>
      `;
    }

    const endTime = alarm.createdAt + alarm.durationMinutes * 60000;
    const remaining = Math.max(0, endTime - Date.now());
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    return `
      <div class="alarm-item">
        ${imgHtml}
        <div class="alarm-item-info">
          <span class="alarm-item-name">${alarm.cropName}</span>
          <span class="alarm-item-count">x${alarm.count}</span>
        </div>
        <span class="alarm-item-time">${timeStr}</span>
      </div>
    `;
  }).join('');
}

function startTimerUpdates() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(renderAlarmList, 1000);
}

function stopTimerUpdates() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

// Hasat tamamlama
let pendingAlarmId = null;

function setupHarvestModal() {
  const modal = document.getElementById('harvest-modal');
  const title = document.getElementById('harvest-modal-title');
  const checkbox = document.getElementById('harvest-prev-checkbox');
  const revenueInput = document.getElementById('harvest-revenue-input');
  const btnSave = document.getElementById('btn-harvest-save');

  document.getElementById('alarm-list').addEventListener('click', (e) => {
    const btn = e.target.closest('.alarm-complete-btn');
    if (!btn) return;
    pendingAlarmId = btn.dataset.alarmId;

    // Modal başlığını güncelle
    Storage.getAlarms().then(alarms => {
      const alarm = alarms.find(a => a.alarmId === pendingAlarmId);
      if (alarm) {
        title.textContent = `${alarm.cropName} x${alarm.count} hasat`;
      }
    });

    // Formu sıfırla
    checkbox.checked = false;
    revenueInput.value = '';
    modal.classList.remove('hidden');
    revenueInput.focus();
  });

  btnSave.addEventListener('click', async () => {
    if (pendingAlarmId) {
      const fromPrevious = checkbox.checked;
      const revenue = parseInt(revenueInput.value) || 0;
      await AlarmManager.completeAlarm(pendingAlarmId, fromPrevious, revenue, cropsData);
      pendingAlarmId = null;
    }
    modal.classList.add('hidden');
    renderAlarmList();
  });
}

async function initTimerPage() {
  await loadCrops();
  renderCropGrid();
  await renderAlarmList();
  startTimerUpdates();
  setupHarvestModal();
}
