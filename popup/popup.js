// Sayfa geçişi
function setupTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  const pages = document.querySelectorAll('.page');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      pages.forEach(p => p.classList.remove('active'));

      if (target === 'timer') {
        document.getElementById('timer-page').classList.add('active');
        startTimerUpdates();
      } else if (target === 'profit') {
        document.getElementById('profit-page').classList.add('active');
        stopTimerUpdates();
        renderProfitTable();
      } else if (target === 'stats') {
        document.getElementById('stats-page').classList.add('active');
        stopTimerUpdates();
        renderStats();
      }
    });
  });
}

// Storage değişikliklerini dinle (reaktif UI)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.alarms) {
    renderAlarmList();
  }

  if (area === 'sync' && (changes.profitRecords || changes.totals)) {
    renderProfitTable();
    if (document.getElementById('stats-page').classList.contains('active')) {
      renderStats();
    }
  }
});

// Init
document.addEventListener('DOMContentLoaded', async () => {
  await Storage.migrateToSync();
  setupTabs();
  await initTimerPage();
  await initProfitPage();
});
