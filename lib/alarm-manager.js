const DEBOUNCE_SECONDS = 30;

const AlarmManager = {
  async addCrop(crop) {
    const alarms = await Storage.getAlarms();
    const now = Date.now();

    // Debounce: aynı crop için son 30 saniye içinde oluşturulmuş tamamlanmamış alarm var mı?
    const recentAlarm = alarms.find(
      a => a.cropId === crop.id &&
           !a.completed &&
           (now - a.createdAt) < DEBOUNCE_SECONDS * 1000
    );

    if (recentAlarm) {
      // Mevcut alarma ekle
      recentAlarm.count += 1;
      recentAlarm.lastAddedAt = now;
      await Storage.saveAlarms(alarms);
      return { action: 'updated', alarm: recentAlarm };
    }

    // Yeni alarm oluştur
    const alarmId = `${crop.id}_${now}`;
    const newAlarm = {
      alarmId,
      cropId: crop.id,
      cropName: crop.name,
      count: 1,
      createdAt: now,
      lastAddedAt: now,
      durationMinutes: crop.growTimeMinutes,
      completed: false
    };

    alarms.push(newAlarm);
    await Storage.saveAlarms(alarms);

    // Service worker'a alarm oluşturmasını söyle
    chrome.runtime.sendMessage({
      type: 'CREATE_ALARM',
      alarmId,
      delayInMinutes: crop.growTimeMinutes
    });

    return { action: 'created', alarm: newAlarm };
  },

  async removeCrop(cropId) {
    const alarms = await Storage.getAlarms();

    // Bu crop'un en son oluşturulmuş aktif (tamamlanmamış) alarmını bul
    const activeAlarms = alarms
      .filter(a => a.cropId === cropId && !a.completed)
      .sort((a, b) => b.createdAt - a.createdAt);

    if (activeAlarms.length === 0) return null;

    const latestAlarm = activeAlarms[0];

    if (latestAlarm.count > 1) {
      latestAlarm.count -= 1;
      await Storage.saveAlarms(alarms);
      return { action: 'decremented', alarm: latestAlarm };
    }

    // count 1 ise alarmı tamamen sil
    const index = alarms.findIndex(a => a.alarmId === latestAlarm.alarmId);
    alarms.splice(index, 1);
    await Storage.saveAlarms(alarms);

    chrome.runtime.sendMessage({
      type: 'CANCEL_ALARM',
      alarmId: latestAlarm.alarmId
    });

    return { action: 'removed', alarm: latestAlarm };
  },

  async completeAlarm(alarmId, fromPreviousHarvest, manualRevenue, crops) {
    const alarms = await Storage.getAlarms();
    const alarm = alarms.find(a => a.alarmId === alarmId);
    if (!alarm) return null;

    // Alarm kaydını sil
    const index = alarms.indexOf(alarm);
    alarms.splice(index, 1);
    await Storage.saveAlarms(alarms);

    // Kâr/zarar kaydı oluştur
    const cropData = crops.find(c => c.id === alarm.cropId);
    if (!cropData) return null;

    const cost = fromPreviousHarvest ? 0 : alarm.count * cropData.buyPrice;
    const revenue = manualRevenue;

    const profitRecord = {
      id: `profit_${Date.now()}`,
      cropId: alarm.cropId,
      cropName: alarm.cropName,
      quantity: alarm.count,
      cost,
      revenue,
      fromPreviousHarvest,
      timestamp: Date.now()
    };

    const records = await Storage.getProfitRecords();
    records.push(profitRecord);
    await Storage.saveProfitRecords(records);

    // Toplamları güncelle
    const totals = await Storage.getTotals();
    totals.totalCost += cost;
    totals.totalRevenue += revenue;
    await Storage.saveTotals(totals);

    return profitRecord;
  }
};
