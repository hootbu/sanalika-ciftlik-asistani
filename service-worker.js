// Service Worker - Alarm ve bildirim yönetimi

importScripts('lib/storage.js');

// Popup'tan gelen mesajları dinle
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CREATE_ALARM') {
    chrome.alarms.create(message.alarmId, {
      delayInMinutes: message.delayInMinutes
    });
    sendResponse({ success: true });
  }

  if (message.type === 'CANCEL_ALARM') {
    chrome.alarms.clear(message.alarmId);
    sendResponse({ success: true });
  }

  return true;
});

// Alarm tetiklendiğinde
chrome.alarms.onAlarm.addListener(async (alarm) => {
  const alarms = await Storage.getAlarms();
  const alarmData = alarms.find(a => a.alarmId === alarm.name);

  if (!alarmData) return;

  // Alarmı tamamlandı olarak işaretle
  alarmData.completed = true;
  await Storage.saveAlarms(alarms);

  // Masaüstü bildirimi göster
  chrome.notifications.create(alarm.name, {
    type: 'basic',
    iconUrl: 'assets/icons/icon128.png',
    title: '🌾 Hasat Zamanı!',
    message: `${alarmData.cropName} x${alarmData.count} hazır! Toplamayı unutma, çürümesin!`,
    requireInteraction: true,
    silent: true
  });
});

// Bildirime tıklandığında popup'ı aç
chrome.notifications.onClicked.addListener((notificationId) => {
  chrome.notifications.clear(notificationId);
});
