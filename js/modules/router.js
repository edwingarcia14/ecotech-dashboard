/**
 * Módulo Enrutador SPA (js/modules/router.js)
 * Controla el cambio de vistas, el estado activo en la navegación, la carga asíncrona
 * protegida contra cambios rápidos y el desplazamiento suave en pantallas móviles.
 */

import { appState } from './state.js';
import {
    startTelemetrySimulation,
    stopTelemetrySimulation,
    updateFooterSyncTime
} from './telemetry.js';
import { viewRenderers } from './views.js';

const dynamicContent = document.getElementById('dynamic-content');
const navLinks = document.querySelectorAll('.nav-link');

// Token incremental para invalidar cargas anteriores si el usuario cambia rápido de vista
let navigationToken = 0;

// Marca visualmente el enlace correspondiente a la vista activa
export function setActiveNavLink(viewName) {
    navLinks.forEach((link) => {
        link.classList.toggle('nav-link--active', link.getAttribute('data-view') === viewName);
    });
}

// Carga una vista; si `instant` es true, renderiza sin pantalla de carga ni espera
export function loadView(viewName, { instant = false } = {}) {
    stopTelemetrySimulation();
    const token = ++navigationToken;
    const renderer = viewRenderers[viewName] || viewRenderers.overview;
    appState.currentView = viewRenderers[viewName] ? viewName : 'overview';
    setActiveNavLink(appState.currentView);

    if (!dynamicContent) return Promise.resolve(false);

    if (!instant) {
        dynamicContent.innerHTML = `
            <header class="content-header">
                <h1 class="content-title">Cargando telemetría...</h1>
                <p class="content-subtitle">Conectando con la base de datos de los nodos ambientales.</p>
            </header>
        `;
    }

    const delay = instant ? 0 : 400;

    return new Promise((resolve) => {
        setTimeout(() => {
            if (token !== navigationToken) {
                resolve(false);
                return;
            }

            dynamicContent.innerHTML = renderer();
            updateFooterSyncTime();

            if (window.innerWidth <= 992) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            startTelemetrySimulation(appState.currentView);
            resolve(true);
        }, delay);
    });
}

// Conecta los clics del menú de navegación con el enrutador
export function initNavigation() {
    navLinks.forEach((link) => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            const viewName = link.getAttribute('data-view');
            await loadView(viewName);
        });
    });
}