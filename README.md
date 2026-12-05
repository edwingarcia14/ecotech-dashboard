# 🌍 EcoTech Dashboard | Monitor Ambiental & Clima (SPA)

**EcoTech Dashboard** es una aplicación web de una sola página (SPA) enfocada en el monitoreo climático y el índice de calidad del aire (AQI) en tiempo real. Simula la telemetría de una red de estaciones ambientales distribuidas en la región de Popayán con una interfaz técnica oscura, controles interactivos y persistencia local.

## 🖼️ Vista Previa del Sitio

<p align="center">
  <img src="assets/img/ecotech-dashboard.png" alt="Vista previa del Monitor Ambiental y Clima EcoTech Dashboard" width="100%" />
</p>

Este proyecto forma parte de mi portafolio de desarrollo frontend y arquitectura web modular.

## 🛠️ Tecnologías y Enfoque de Desarrollo

El proyecto está construido con tecnologías web nativas, priorizando la claridad estructural, la modularidad y la respuesta adaptativa:

- **HTML5 Semántico y Accesibilidad:** Uso de etiquetas estructurales (`<header>`, `<main>`, `<aside>`, `<section>`, `<article>`, `<footer>`, `<progress>`, `<code>`) evitando `<div>` en la estructura principal y en las plantillas dinámicas, junto con atributos `aria-label` y `aria-expanded` en controles interactivos.
- **CSS3 Puro:** Tema oscuro *Eco-Tech* basado en variables personalizadas (`:root`), CSS Grid y Flexbox, reglas agrupadas sin `!important`, efectos hover condicionados a `@media (hover: hover)` y barra de navegación fija al desplazarse en vistas móviles (`<= 992px`).
- **JavaScript Modular (ES Modules):** Código organizado en módulos especializados (`js/main.js` y `js/modules/*`) que separan estado y persistencia (`localStorage`), plantillas semánticas, motor de telemetría/alertas y enrutador SPA asíncrono con control de cancelación al cambiar rápido de vista.

## ✨ Características Clave

- **Navegación SPA Asíncrona:** Cambio fluido entre vistas sin recargar la página, limpiando intervalos activos al salir de vistas con telemetría en vivo y evitando condiciones de carrera entre navegaciones.
- **Simulación de Sensores en Tiempo Real:** Actualización periódica de AQI, material particulado (`PM2.5`), temperatura, sensación térmica, humedad relativa, viento y hora de sincronización en el pie de página para la estación activa.
- **Umbrales AQI y Alertas Persistentes:** Clasificación automática de calidad del aire (**ÓPTIMO** `0–50`, **MODERADO** `51–100`, **ALERTA** `101+`), actualización visual de tarjetas/estados y registro de eventos en `localStorage` con opción de **Limpiar historial**.
- **Buscador y Controles Operativos:** Filtrado en vivo de estaciones y zonas desde el encabezado, cambio de estación activa, activación o pausa de nodos, alternancia entre grados Celsius (`°C`) y Fahrenheit (`°F`) y sincronización manual.
- **Diseño Responsivo y Menú Fijo:** Barra lateral colapsable en escritorio y barra de navegación fija bajo el encabezado en dispositivos móviles para cambiar de sección en cualquier punto del recorrido.

## 🗂️ Estructura del Proyecto

```text
ecotech-dashboard/
├── assets/
│   ├── brand/           # Identidad y logotipo de marca
│   └── img/             # Capturas y recursos gráficos del dashboard
├── css/
│   └── style.css        # Variables Eco-Tech, estilos de vistas, estados y responsive
├── js/
│   ├── main.js          # Punto de entrada, eventos de interfaz, buscador y controles
│   └── modules/
│       ├── state.js     # Estado global, datos base, umbrales AQI, formato y localStorage
│       ├── views.js     # Plantillas HTML semánticas por sección
│       ├── telemetry.js # Fluctuación de sensores, alertas y sincronización del DOM
│       └── router.js    # Enrutador SPA asíncrono y control de navegación
├── index.html           # Documento principal de la aplicación
├── LICENSE              # Licencia del proyecto (MIT)
└── README.md            # Documentación técnica del proyecto
```

## 🔮 Vistas del Sistema Incorporadas

1. **📊 Vista General:** Resumen de la estación activa (AQI con barra `<progress>` y estado dinámico, temperatura en `°C` o `°F`, sensación térmica, humedad, viento y sincronización manual).
2. **🍃 Calidad del Aire:** Lectura detallada de material particulado (`PM2.5` en `µg/m³`), dióxido de nitrógeno (`NO₂` en `ppb`) y monóxido de carbono (`CO` en `ppm`).
3. **🔮 Pronóstico Extendido:** Tendencia meteorológica para los próximos días adaptada a la unidad de temperatura seleccionada.
4. **🗺️ Estaciones Locales:** Listado filtrable de estaciones de la red para seleccionar el nodo activo o pausar/activar su estado operativo.
5. **🚨 Alertas Ambientales:** Registro cronológico de avisos generados por cambios en los umbrales AQI, guardado en `localStorage` y administrable mediante **Limpiar historial**.

## 💡 Cómo Ejecutar el Proyecto

1. Clona o descarga el repositorio en tu equipo.
2. Abre la carpeta con un servidor local (por ejemplo, **Live Server** en VS Code o `npx serve`), ya que los **ES Modules** (`<script type="module">`) requieren servir los archivos mediante HTTP/HTTPS.
3. Abre la dirección local indicada por el servidor en tu navegador.

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.

---
<p align="center">
  <img src="assets/brand/logo.png" alt="Sello Many" width="45" />
  <br />
  <sub><b>Desarrollado por Edwin García</b> | 2026</sub>
</p>
