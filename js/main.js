/**
 * Punto de Entrada Principal (js/main.js)
 * Conecta los módulos de estado, vistas, telemetría y enrutador, registra los eventos
 * interactivos (unidad °C/°F, sincronización manual, alertas, estaciones, buscador y sidebar)
 * e inicia la aplicación.
 */

import { initNavigation, loadView } from './modules/router.js';
import { appState, getActiveStation, saveAlerts, STORAGE_KEYS } from './modules/state.js';
import {
    recordAlertIfNeeded,
    startTelemetrySimulation,
    stepStationTelemetry,
    syncDomWithState,
    updateFooterSyncTime
} from './modules/telemetry.js';

const dynamicContent = document.getElementById('dynamic-content');
const searchInput = document.querySelector('.search-input');
const sidebar = document.querySelector('.dash-sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');

// Delegación de eventos para botones generados dentro de cada vista
function bindDynamicControls() {
    if (!dynamicContent) return;

    dynamicContent.addEventListener('click', (event) => {
        const target = event.target.closest('button');
        if (!target) return;

        if (target.id === 'toggle-unit-btn') {
            appState.tempUnit = appState.tempUnit === 'C' ? 'F' : 'C';
            localStorage.setItem(STORAGE_KEYS.TEMP_UNIT, appState.tempUnit);
            syncDomWithState();
            return;
        }

        if (target.id === 'sync-now-btn') {
            stepStationTelemetry(getActiveStation());
            syncDomWithState();
            return;
        }

        if (target.id === 'clear-alerts-btn') {
            appState.alerts = [];
            appState.lastAqiCategory = getAqiMeta(getActiveStation().aqi).category;
            saveAlerts();
            loadView('alerts', { instant: true });
            return;
        }

        const selectId = target.getAttribute('data-select-station');
        if (selectId) {
            appState.activeStationId = selectId;
            localStorage.setItem(STORAGE_KEYS.STATION_ID, selectId);
            loadView('overview', { instant: true });
            return;
        }

        const toggleId = target.getAttribute('data-toggle-station');
        if (toggleId) {
            const station = appState.stations.find((s) => s.id === toggleId);
            if (station) {
                station.status = station.status === 'ONLINE' ? 'PAUSADO' : 'ONLINE';
                loadView('stations', { instant: true });
            }
        }
    });
}

// Filtra estaciones en vivo desde el buscador del encabezado
function initSearch() {
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        appState.searchQuery = e.target.value;
        if (appState.currentView === 'stations' || appState.searchQuery.trim().length > 0) {
            loadView('stations', { instant: true });
        }
    });
}

// Alterna entre modo expandido y compacto del sidebar en escritorio
function initSidebarToggle() {
    if (!sidebarToggle || !sidebar) return;

    sidebarToggle.addEventListener('click', () => {
        const isCollapsed = sidebar.classList.toggle('collapsed');
        sidebarToggle.setAttribute('aria-expanded', String(!isCollapsed));
        sidebarToggle.textContent = isCollapsed ? '❯' : '❮';
    });
}

// Inicialización de eventos y telemetría al cargar la página
initNavigation();
bindDynamicControls();
initSearch();
initSidebarToggle();

recordAlertIfNeeded(getActiveStation());
updateFooterSyncTime();
startTelemetrySimulation('overview');