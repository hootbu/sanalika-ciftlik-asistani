const Storage = {
  // === Local (alarmlar için) ===
  async get(key) {
    const result = await chrome.storage.local.get(key);
    return result[key] ?? null;
  },

  async set(key, value) {
    await chrome.storage.local.set({ [key]: value });
  },

  // === Sync (profit verileri için) ===
  async getSync(key) {
    const result = await chrome.storage.sync.get(key);
    return result[key] ?? null;
  },

  async setSync(key, value) {
    await chrome.storage.sync.set({ [key]: value });
  },

  // === Alarm metodları (local) ===
  async getAlarms() {
    return (await this.get('alarms')) || [];
  },

  async saveAlarms(alarms) {
    await this.set('alarms', alarms);
  },

  // === Profit metodları (sync) ===
  async getProfitRecords() {
    return (await this.getSync('profitRecords')) || [];
  },

  async saveProfitRecords(records) {
    await this.setSync('profitRecords', records);
  },

  async getTotals() {
    return (await this.getSync('totals')) || { totalCost: 0, totalRevenue: 0 };
  },

  async saveTotals(totals) {
    await this.setSync('totals', totals);
  },

  // === Migration: local → sync (bir kerelik) ===
  async migrateToSync() {
    const migrated = await this.get('syncMigrationDone');
    if (migrated) return;

    const localRecords = await this.get('profitRecords');
    const localTotals = await this.get('totals');

    if (localRecords && localRecords.length > 0) {
      // Sync'te zaten veri varsa birleştirme
      const syncRecords = (await this.getSync('profitRecords')) || [];
      if (syncRecords.length === 0) {
        await this.setSync('profitRecords', localRecords);
      }
      await chrome.storage.local.remove('profitRecords');
    }

    if (localTotals) {
      const syncTotals = await this.getSync('totals');
      if (!syncTotals || (syncTotals.totalCost === 0 && syncTotals.totalRevenue === 0)) {
        await this.setSync('totals', localTotals);
      }
      await chrome.storage.local.remove('totals');
    }

    await this.set('syncMigrationDone', true);
  }
};
