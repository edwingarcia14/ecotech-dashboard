/**
 * Módulo de Estado y Datos (js/modules/state.js)
 * Centraliza los datos iniciales de estaciones y pronóstico, el estado activo de la SPA,
 * los umbrales de calidad del aire (AQI), la conversión °C / °F y la persistencia en localStorage.
 */

export const STORAGE_KEYS = {
    STATION_ID: 'ecotech_active_station',
    TEMP_UNIT: 'ecotech_temp_unit',
    ALERTS: 'ecotech_alerts_log'
};

// Catálogo base de estaciones ambientales de la red
export const DEFAULT_STATIONS = [
    {
        id: 'ICA-CENTRAL',
        name: 'Estación Central',
        zone: 'Popayán',
        status: 'ONLINE',
        aqi: 34,
        pm25: 8.2,
        no2: 14.5,
        co: 0.3,
        tempC: 24.0,
        feelsC: 25.0,
        humidity: 62,
        windKmh: 12,
        windDir: 'NNE',
        gustsKmh: 18,
        pressureHpa: 1012
    },
    {
        id: 'NODO-NORTE',
        name: 'Nodo Norte (Campanario)',
        zone: 'Campanario',
        status: 'ONLINE',
        aqi: 29,
        pm25: 7.1,
        no2: 12.0,
        co: 0.2,
        tempC: 22.5,
        feelsC: 23.0,
        humidity: 66,
        windKmh: 14,
        windDir: 'NE',
        gustsKmh: 20,
        pressureHpa: 1014
    },
    {
        id: 'NODO-SUR',
        name: 'Nodo Sur (Centro)',
        zone: 'Centro Histórico',
        status: 'ONLINE',
        aqi: 46,
        pm25: 10.4,
        no2: 18.2,
        co: 0.5,
        tempC: 25.0,
        feelsC: 26.0,
        humidity: 59,
        windKmh: 10,
        windDir: 'ESE',
        gustsKmh: 15,
        pressureHpa: 1011
    }
];

// Datos base de pronóstico meteorológico extendido
export const FORECAST_DAYS = [
    { id: 'tomorrow', label: 'Mañana', tempC: 23, summary: '🌦️ Chubascos parciales' },
    { id: 'day-after', label: 'Siguiente Día', tempC: 25, summary: '☀️ Despejado' }
];

// Limita un número dentro de un rango mínimo y máximo
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// Formatea la hora local para registros de alertas y sincronización
export function formatClockTime(date) {
    return date.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Recupera el historial de alertas desde localStorage o crea una inicial limpia
function loadStoredAlerts() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.ALERTS);
        if (!raw) {
            return [
                {
                    id: 'init-ok',
                    level: 'good',
                    title: 'Sistema Estable',
                    detail: 'No se registran alertas de contaminación ni eventos meteorológicos extremos en este momento.',
                    timestamp: formatClockTime(new Date())
                }
            ];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

// Estado global de la aplicación
export const appState = {
    currentView: 'overview',
    searchQuery: '',
    tempUnit: localStorage.getItem(STORAGE_KEYS.TEMP_UNIT) === 'F' ? 'F' : 'C',
    stations: structuredClone(DEFAULT_STATIONS),
    activeStationId: localStorage.getItem(STORAGE_KEYS.STATION_ID) || 'ICA-CENTRAL',
    alerts: loadStoredAlerts(),
    lastAqiCategory: null
};

// Guarda las últimas 20 alertas en localStorage
export function saveAlerts() {
    try {
        localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(appState.alerts.slice(0, 20)));
    } catch {
        // Ignorar errores de almacenamiento si el navegador bloquea o llena localStorage
    }
}

// Devuelve la estación seleccionada actualmente (o la primera como respaldo)
export function getActiveStation() {
    return appState.stations.find((s) => s.id === appState.activeStationId) || appState.stations[0];
}

// Convierte y formatea temperatura en °C o °F según la preferencia activa
export function formatTemp(tempC, includeDecimals = false) {
    const value = appState.tempUnit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
    const formatted = includeDecimals ? Number(value.toFixed(1)) : Math.round(value);
    return `${formatted}°${appState.tempUnit}`;
}

// Clasifica el valor AQI según umbrales estándar y devuelve clases CSS y mensaje
export function getAqiMeta(aqi) {
    if (aqi <= 50) {
        return {
            category: 'good',
            label: 'ÓPTIMO',
            badgeClass: 'status-healthy',
            cardClass: 'aqi-card-good',
            advice: 'Sin riesgos para la salud ambiental'
        };
    }
    if (aqi <= 100) {
        return {
            category: 'moderate',
            label: 'MODERADO',
            badgeClass: 'status-warning',
            cardClass: 'aqi-card-moderate',
            advice: 'Calidad aceptable; grupos sensibles vigilen síntomas'
        };
    }
    return {
        category: 'alert',
        label: 'ALERTA',
        badgeClass: 'status-alert',
        cardClass: 'aqi-card-alert',
        advice: 'Precaución recomendada en exteriores'
    };
}