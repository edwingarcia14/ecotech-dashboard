/**
 * Módulo de Vistas / Plantillas Semánticas (js/modules/views.js)
 * Genera el marcado HTML de cada sección de la SPA usando etiquetas semánticas
 */

import { FORECAST_DAYS, appState, formatTemp, getActiveStation, getAqiMeta } from './state.js';

// Vista principal con métricas clave de la estación activa
export function renderOverviewTemplate() {
    const station = getActiveStation();
    const aqiMeta = getAqiMeta(station.aqi);

    return `
        <header class="content-header">
            <h1 class="content-title">Vista General</h1>
            <p class="content-subtitle">${station.name} — Resumen Climático y del Aire en ${station.zone}.</p>
        </header>

        <section class="card-inner-header" aria-label="Controles de telemetría">
            <span class="system-code">NODO ACTIVO: ${station.id}</span>
            <section class="storage-info">
                <button type="button" id="toggle-unit-btn" class="action-btn" aria-label="Cambiar unidad de temperatura">
                    Unidad: °${appState.tempUnit}
                </button>
                <button type="button" id="sync-now-btn" class="action-btn" aria-label="Sincronizar lecturas ahora">
                    Sincronizar
                </button>
            </section>
        </section>

        <section class="content-grid" aria-label="Métricas ambientales clave">
            <article id="aqi-card" class="content-card content-card--featured ${aqiMeta.cardClass}">
                <header class="card-inner-header">
                    <h2 class="card-title">Calidad del Aire Actual</h2>
                    <span class="system-code">ID: ${station.id}</span>
                </header>
                <section class="metric-display">
                    <header class="storage-info">
                        <span id="aqi-number" class="metric-number">${station.aqi}</span>
                        <span id="aqi-status" class="storage-status ${aqiMeta.badgeClass}">${aqiMeta.label}</span>
                    </header>
                    <progress id="aqi-bar" class="storage-bar" value="${station.aqi}" max="500" aria-label="Índice de calidad del aire"></progress>
                </section>
                <footer class="storage-footer">
                    <span class="storage-data">Partículas PM2.5 dominantes</span>
                    <span id="aqi-advice" class="storage-text-info">${aqiMeta.advice}</span>
                </footer>
            </article>

            <article class="content-card">
                <header class="card-inner-header">
                    <h3 class="card-title-secondary">Temperatura</h3>
                    <span class="system-code">SHT31-D Sensor</span>
                </header>
                <section class="metric-display">
                    <header class="storage-info">
                        <span id="temp-number" class="metric-number">${formatTemp(station.tempC, true)}</span>
                        <span class="storage-status status-healthy">Estable</span>
                    </header>
                </section>
                <footer class="storage-footer">
                    <span id="feels-number" class="storage-data">Sensación térmica: ${formatTemp(station.feelsC, false)}</span>
                    <span id="humidity-number" class="storage-text-info">💧 ${station.humidity}% Humedad Relativa</span>
                </footer>
            </article>

            <article class="content-card">
                <header class="card-inner-header">
                    <h3 class="card-title-secondary">Velocidad del Viento</h3>
                    <span class="system-code">Anemómetro Digital</span>
                </header>
                <section class="metric-display">
                    <header class="storage-info">
                        <span class="metric-number"><span id="wind-number">${station.windKmh}</span> <code class="system-code">km/h</code></span>
                        <span class="storage-status status-healthy">${station.windDir}</span>
                    </header>
                </section>
                <footer class="storage-footer">
                    <span class="storage-data">Rachas máximas: ${station.gustsKmh} km/h</span>
                    <span class="storage-text-info">🧭 Barómetro: ${station.pressureHpa} hPa</span>
                </footer>
            </article>
        </section>
    `;
}

// Vista detallada de partículas y gases contaminantes
export function renderAirQualityTemplate() {
    const station = getActiveStation();

    return `
        <header class="content-header">
            <h1 class="content-title">Calidad del Aire Detallada</h1>
            <p class="content-subtitle">Desglose de material particulado y gases en ${station.name}.</p>
        </header>
        <section class="content-grid" aria-label="Gases y partículas">
            <article class="content-card">
                <header class="card-inner-header">
                    <h3 class="card-title-secondary">Material Particulado (PM2.5)</h3>
                    <span class="system-code">µg/m³</span>
                </header>
                <section class="metric-display">
                    <header class="storage-info">
                        <span id="pm25-number" class="metric-number">${station.pm25.toFixed(1)}</span>
                        <span class="storage-status status-healthy">Excelente</span>
                    </header>
                </section>
            </article>
            <article class="content-card">
                <header class="card-inner-header">
                    <h3 class="card-title-secondary">Dióxido de Nitrógeno (NO₂)</h3>
                    <span class="system-code">ppb</span>
                </header>
                <section class="metric-display">
                    <header class="storage-info">
                        <span class="metric-number">${station.no2.toFixed(1)}</span>
                        <span class="storage-status status-healthy">Bajo</span>
                    </header>
                </section>
            </article>
            <article class="content-card">
                <header class="card-inner-header">
                    <h3 class="card-title-secondary">Monóxido de Carbono (CO)</h3>
                    <span class="system-code">ppm</span>
                </header>
                <section class="metric-display">
                    <header class="storage-info">
                        <span class="metric-number">${station.co.toFixed(1)}</span>
                        <span class="storage-status status-healthy">Normal</span>
                    </header>
                </section>
            </article>
        </section>
    `;
}

// Vista de pronóstico meteorológico para los próximos días
export function renderForecastTemplate() {
    const cardsHtml = FORECAST_DAYS.map(
        (day) => `
            <article class="content-card">
                <h3 class="card-title-secondary">${day.label}</h3>
                <p class="metric-number">${formatTemp(day.tempC, false)}</p>
                <footer class="storage-footer"><span>${day.summary}</span></footer>
            </article>
        `
    ).join('');

    return `
        <header class="content-header">
            <h1 class="content-title">Pronóstico Extendido</h1>
            <p class="content-subtitle">Tendencia meteorológica para los próximos días (°${appState.tempUnit}).</p>
        </header>
        <section class="content-grid" aria-label="Días de pronóstico">
            ${cardsHtml}
        </section>
    `;
}

// Filtra estaciones según el texto escrito en el buscador del header
function getFilteredStations() {
    const query = appState.searchQuery.trim().toLowerCase();
    if (!query) return appState.stations;

    return appState.stations.filter(
        (s) =>
            s.name.toLowerCase().includes(query) ||
            s.zone.toLowerCase().includes(query) ||
            s.id.toLowerCase().includes(query)
    );
}

// Vista de estaciones locales con selección de nodo activo y pausa/activación
export function renderStationsTemplate() {
    const matches = getFilteredStations();

    if (matches.length === 0) {
        return `
            <header class="content-header">
                <h1 class="content-title">Estaciones Locales</h1>
                <p class="content-subtitle">No se encontraron estaciones para "${appState.searchQuery}".</p>
            </header>
            <section class="content-grid" aria-label="Sin resultados">
                <article class="content-card">
                    <h3 class="card-title-secondary">Sin coincidencias</h3>
                    <p class="card-text">Prueba buscando por Campanario, Centro o Popayán.</p>
                </article>
            </section>
        `;
    }

    const cardsHtml = matches
        .map((station) => {
            const isOnline = station.status === 'ONLINE';
            const isSelected = station.id === appState.activeStationId;
            const badgeClass = isOnline ? 'status-healthy' : 'status-warning';

            return `
                <article class="content-card ${isSelected ? 'aqi-card-good' : ''}">
                    <header class="card-inner-header">
                        <h3 class="card-title-secondary">${station.name}</h3>
                        <span class="system-code">Estado: ${station.status}</span>
                    </header>
                    <section class="metric-display">
                        <header class="storage-info">
                            <span class="metric-number">AQI ${station.aqi}</span>
                            <span class="storage-status ${badgeClass}">${station.zone}</span>
                        </header>
                    </section>
                    <footer class="storage-footer">
                        <button type="button" class="action-btn" data-select-station="${station.id}">
                            ${isSelected ? 'Activa' : 'Seleccionar'}
                        </button>
                        <button type="button" class="action-btn" data-toggle-station="${station.id}">
                            ${isOnline ? 'Pausar nodo' : 'Activar nodo'}
                        </button>
                    </footer>
                </article>
            `;
        })
        .join('');

    return `
        <header class="content-header">
            <h1 class="content-title">Estaciones Locales</h1>
            <p class="content-subtitle">Estado operativo de los nodos distribuidos en la región.</p>
        </header>
        <section class="content-grid" aria-label="Nodos de la red">
            ${cardsHtml}
        </section>
    `;
}

// Vista de historial de alertas ambientales
export function renderAlertsTemplate() {
    const cardsHtml =
        appState.alerts.length === 0
            ? `
                <article class="content-card aqi-card-good">
                    <header class="card-inner-header">
                        <h3 class="card-title-secondary">Historial Vacío</h3>
                        <span class="system-code">SIN REGISTROS</span>
                    </header>
                    <p class="card-text">No hay alertas registradas en este momento. Los avisos aparecerán aquí cuando una estación entre en estado MODERADO o ALERTA.</p>
                </article>
            `
            : appState.alerts
                  .map((item) => {
                      const borderClass =
                          item.level === 'alert'
                              ? 'aqi-card-alert'
                              : item.level === 'moderate'
                                ? 'aqi-card-moderate'
                                : 'aqi-card-good';

                      return `
                          <article class="content-card ${borderClass}">
                              <header class="card-inner-header">
                                  <h3 class="card-title-secondary">${item.title}</h3>
                                  <span class="system-code">${item.timestamp}</span>
                              </header>
                              <p class="card-text">${item.detail}</p>
                          </article>
                      `;
                  })
                  .join('');

    return `
        <header class="content-header">
            <h1 class="content-title">Alertas Ambientales</h1>
            <p class="content-subtitle">Historial de contingencias y avisos automáticos.</p>
        </header>
        <section class="card-inner-header" aria-label="Gestión de alertas">
            <span class="system-code">EVENTOS: ${appState.alerts.length}</span>
            <button type="button" id="clear-alerts-btn" class="action-btn">Limpiar historial</button>
        </section>
        <section class="content-grid" aria-label="Alertas">
            ${cardsHtml}
        </section>
    `;
}

// Diccionario que asocia cada identificador de vista con su función renderizadora
export const viewRenderers = {
    overview: renderOverviewTemplate,
    'air-quality': renderAirQualityTemplate,
    forecast: renderForecastTemplate,
    stations: renderStationsTemplate,
    alerts: renderAlertsTemplate
};