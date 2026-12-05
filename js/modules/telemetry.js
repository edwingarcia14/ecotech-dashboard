/**
 * Módulo de Telemetría en Tiempo Real (js/modules/telemetry.js)
 * Gestiona el ciclo de vida del intervalo de sensores, calcula fluctuaciones de AQI,
 * temperatura, humedad, viento y PM2.5, registra alertas al cambiar de categoría AQI
 * y sincroniza el DOM y la hora del footer.
 */

import {
    appState,
    clamp,
    formatClockTime,
    formatTemp,
    getActiveStation,
    getAqiMeta,
    saveAlerts
} from './state.js';

let telemetryIntervalId = null;

// Registra una alerta si la estación cambia a un nivel moderado o de alerta
export function recordAlertIfNeeded(station) {
    const meta = getAqiMeta(station.aqi);
    if (meta.category === appState.lastAqiCategory) return;

    appState.lastAqiCategory = meta.category;
    if (meta.category === 'good') return;

    appState.alerts.unshift({
        id: `${station.id}-${Date.now()}`,
        level: meta.category,
        title: `${meta.label} en ${station.name} (AQI ${station.aqi})`,
        detail: `PM2.5 registrado en ${station.pm25} µg/m³ (${station.zone}). ${meta.advice}.`,
        timestamp: formatClockTime(new Date())
    });
    saveAlerts();
}

// Actualiza cualquier elemento marcado con [data-sync-time] (por ejemplo en el footer)
export function updateFooterSyncTime() {
    const syncTargets = document.querySelectorAll('[data-sync-time]');
    const nowText = formatClockTime(new Date());
    syncTargets.forEach((el) => {
        el.textContent = nowText;
    });
}

// Avanza una lectura simulada de los sensores para una estación ONLINE
export function stepStationTelemetry(station) {
    if (station.status !== 'ONLINE') return;

    const deltaAqi = Math.floor(Math.random() * 5) - 2;
    station.aqi = clamp(station.aqi + deltaAqi, 20, 130);

    const nextTemp = 22.5 + Math.random() * 3.5;
    station.tempC = Number(nextTemp.toFixed(1));
    station.feelsC = Math.round(station.tempC + 1);

    const deltaHum = Math.floor(Math.random() * 3) - 1;
    station.humidity = clamp(station.humidity + deltaHum, 55, 78);

    const deltaWind = Math.floor(Math.random() * 3) - 1;
    station.windKmh = clamp(station.windKmh + deltaWind, 7, 18);

    const deltaPm = Math.random() * 0.6 - 0.3;
    station.pm25 = Number(clamp(station.pm25 + deltaPm, 5.5, 16.5).toFixed(1));

    recordAlertIfNeeded(station);
    updateFooterSyncTime();
}

// Refleja los valores actuales del estado en los nodos visibles de la vista activa
export function syncDomWithState() {
    const station = getActiveStation();

    if (appState.currentView === 'overview') {
        const aqiNumber = document.getElementById('aqi-number');
        const aqiBar = document.getElementById('aqi-bar');
        const aqiCard = document.getElementById('aqi-card');
        const aqiStatus = document.getElementById('aqi-status');
        const aqiAdvice = document.getElementById('aqi-advice');
        const tempNumber = document.getElementById('temp-number');
        const feelsNumber = document.getElementById('feels-number');
        const humidityNumber = document.getElementById('humidity-number');
        const windNumber = document.getElementById('wind-number');
        const unitBtn = document.getElementById('toggle-unit-btn');

        const meta = getAqiMeta(station.aqi);

        if (aqiNumber) aqiNumber.textContent = String(station.aqi);
        if (aqiBar) aqiBar.value = station.aqi;

        if (aqiCard) {
            aqiCard.classList.remove('aqi-card-good', 'aqi-card-moderate', 'aqi-card-alert');
            aqiCard.classList.add(meta.cardClass);
        }
        if (aqiStatus) {
            aqiStatus.textContent = meta.label;
            aqiStatus.classList.remove('status-healthy', 'status-warning', 'status-alert');
            aqiStatus.classList.add(meta.badgeClass);
        }
        if (aqiAdvice) aqiAdvice.textContent = meta.advice;

        if (tempNumber) tempNumber.textContent = formatTemp(station.tempC, true);
        if (feelsNumber) feelsNumber.textContent = `Sensación térmica: ${formatTemp(station.feelsC, false)}`;
        if (humidityNumber) humidityNumber.textContent = `💧 ${station.humidity}% Humedad Relativa`;
        if (windNumber) windNumber.textContent = String(station.windKmh);
        if (unitBtn) unitBtn.textContent = `Unidad: °${appState.tempUnit}`;
    } else if (appState.currentView === 'air-quality') {
        const pm25Number = document.getElementById('pm25-number');
        if (pm25Number) pm25Number.textContent = station.pm25.toFixed(1);
    }
}

// Detiene cualquier intervalo activo para evitar fugas de memoria o duplicados
export function stopTelemetrySimulation() {
    if (telemetryIntervalId !== null) {
        clearInterval(telemetryIntervalId);
        telemetryIntervalId = null;
    }
}

// Inicia la simulación cada 3 segundos únicamente en vistas con telemetría en vivo
export function startTelemetrySimulation(viewName) {
    stopTelemetrySimulation();
    if (viewName !== 'overview' && viewName !== 'air-quality') return;

    telemetryIntervalId = setInterval(() => {
        stepStationTelemetry(getActiveStation());
        syncDomWithState();
    }, 3000);
}