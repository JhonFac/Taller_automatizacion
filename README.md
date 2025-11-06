# Taller SCADA - Sistema de Control y Monitoreo

Aplicación web educativa e interactiva que presenta un sistema SCADA (Supervisory Control and Data Acquisition) completo con diagrama de arquitectura animado, simulador funcional y cuestionario técnico.

## 🎯 Características

### 1. **Diagrama de Arquitectura SCADA Interactivo**
- Representación visual completa del sistema SCADA
- Componentes interactivos con información detallada
- Flechas animadas mostrando el flujo de datos
- Etiquetas de protocolos (4-20 mA, Modbus TCP)
- Leyenda de niveles (Campo, Control, Supervisión)

### 2. **Simulador SCADA Funcional**
- **Tanque Industrial**: Visualización 3D con nivel animado
- **Panel de Control**: Botón ON/OFF para bomba de llenado
- **Indicadores en Tiempo Real**: Nivel, estado de bomba, alarmas
- **Gráfico de Tendencias**: Chart.js con actualización cada segundo
- **Sistema de Alarmas**: Activación visual cuando nivel > 90%
- **Registro de Eventos**: Lista de últimos 10 eventos con timestamps
- **Exportación de Datos**: Descarga del histórico en formato JSON

### 3. **Cuestionario Técnico**
- 6 preguntas sobre conceptos SCADA
- Contador de caracteres por respuesta
- Validación automática con palabras clave
- Resultados con puntuación
- Persistencia de respuestas en localStorage

## 🚀 Tecnologías Utilizadas

- **HTML5** - Estructura semántica
- **CSS3** - Animaciones, Grid, Flexbox, Glassmorphism
- **JavaScript ES6+** - Código modular y vanilla
- **Chart.js v4** - Gráficos de tendencias
- **Anime.js** - Animaciones fluidas
- **Font Awesome 6** - Iconos industriales
- **Google Fonts** - Tipografía (Roboto/Inter)

## 📁 Estructura del Proyecto

```
web_taller/
│
├── index.html              # Página principal
├── css/
│   ├── style.css           # Estilos principales y navegación
│   ├── arquitectura.css    # Estilos del diagrama
│   ├── pantalla-scada.css  # Estilos del simulador
│   └── cuestionario.css    # Estilos del cuestionario
├── js/
│   ├── main.js             # Punto de entrada y navegación
│   ├── arquitectura.js     # Diagrama interactivo SVG
│   ├── scada-simulator.js  # Lógica de simulación principal
│   ├── nivel-controller.js # Control suave del nivel
│   └── cuestionario.js     # Manejo del cuestionario
└── README.md               # Este archivo
```

## 🎮 Funcionalidades del Simulador

### Lógica de Simulación
- **Nivel inicial**: 50%
- **Bomba ON**: Incremento de ~2% por segundo (+ variación aleatoria)
- **Bomba OFF**: Decremento de 1% por segundo
- **Alarma**: Se activa al alcanzar 90% (con histéresis: se desactiva a 85%)
- **Límites**: Automático a 100% (bomba se detiene) y 0% (mínimo)

### Controles
- **Botón ON/OFF**: Enciende/apaga la bomba
- **Doble clic en tanque**: Ajuste manual del nivel
- **Atajos de teclado**:
  - `Espacio`: Toggle bomba
  - `R`: Reset alarma

### Visualización
- Nivel del tanque actualizado en tiempo real
- Gráfico de tendencias con últimos 5 minutos
- Indicadores LED (verde/rojo) para estado de bomba
- Barra de alarma con parpadeo cuando está activa
- Registro de eventos con timestamps

## 🎨 Diseño

### Paleta de Colores
- **Primary**: #0066cc (Azul industrial)
- **Secondary**: #00a86b (Verde SCADA)
- **Danger**: #dc3545 (Rojo alarma)
- **Dark**: #1a1a2e (Fondo oscuro)
- **Accent**: #ffd700 (Dorado para highlights)

### Características de Diseño
- Tema oscuro estilo industrial/tech
- Efectos glassmorphism en cards
- Animaciones suaves y transiciones
- Diseño responsive (mobile-first)
- Efectos de glow y sombras neón

## 📱 Responsive Design

- **Desktop** (>1024px): Layout completo con todas las secciones visibles
- **Tablet** (768px-1024px): Grid adaptativo, elementos apilados
- **Mobile** (<768px): Menú hamburguesa, elementos verticales

## 🚀 Instalación y Uso

### Opción 1: Abrir directamente
1. Descargar/clonar el proyecto
2. Abrir `index.html` en un navegador moderno
3. No requiere servidor local (aunque se recomienda para evitar problemas CORS)

### Opción 2: Servidor local (recomendado)
```bash
# Python 3
python -m http.server 8000

# Node.js (http-server)
npx http-server

# PHP
php -S localhost:8000
```

Luego abrir en el navegador: `http://localhost:8000`

## 📚 Secciones de la Aplicación

### 1. Arquitectura SCADA
Diagrama interactivo que muestra:
- **Nivel de Campo**: Sensor de nivel (4-20 mA), Bomba de llenado
- **Nivel de Control**: PLC con módulo I/O analógico
- **Nivel de Supervisión**: Servidor SCADA, Base de datos histórica, Estación de operador
- **Red de Comunicación**: Ethernet/Modbus TCP

### 2. Simulador SCADA
Pantalla de control completa con:
- Tanque con indicador de nivel dinámico
- Botón de encendido/apagado de bomba
- Indicador luminoso de estado
- Alarma visual (roja) cuando nivel > 90%
- Gráfico de tendencias (5 minutos)
- Registro de eventos
- Botón de reset de alarma

### 3. Cuestionario Técnico
Formulario con 6 preguntas:
1. Función del PLC en SCADA
2. Ventajas de OPC UA/Modbus TCP
3. Información del histórico y frecuencia
4. Consecuencias de pérdida de comunicación
5. Ventajas de SCADA en la nube
6. Propuestas de mejoras

## 💾 Persistencia de Datos

- **LocalStorage**: Guarda estado del simulador y respuestas del cuestionario
- **Exportación**: Descarga del histórico en formato JSON
- **Auto-guardado**: Estado del simulador se guarda automáticamente

## ⌨️ Atajos de Teclado

- `Espacio`: Toggle bomba (en sección simulador)
- `R`: Reset alarma (cuando está activa)
- `Esc`: Cerrar modales/tooltips

## 🔧 Personalización

### Modificar parámetros de simulación
Editar en `js/scada-simulator.js`:
```javascript
// Incremento con bomba activa
const increment = 2 + (Math.random() - 0.5) * 0.5;

// Decremento con bomba inactiva
this.nivel -= 1;

// Umbral de alarma
if (this.nivel >= 90) { ... }
```

### Modificar colores
Editar variables CSS en `css/style.css`:
```css
:root {
  --primary: #0066cc;
  --secondary: #00a86b;
  --danger: #dc3545;
  /* ... */
}
```

## 📊 Requisitos del Sistema

- Navegador moderno (Chrome, Firefox, Edge, Safari)
- JavaScript habilitado
- Conexión a internet (para CDN de librerías)

## 🐛 Solución de Problemas

### El gráfico no se muestra
- Verificar que Chart.js se cargue correctamente desde CDN
- Revisar consola del navegador para errores

### Las animaciones no funcionan
- Verificar que Anime.js se cargue correctamente
- Asegurarse de que el navegador soporte animaciones CSS

### El menú móvil no funciona
- Verificar que el JavaScript esté cargado correctamente
- Revisar la consola para errores

## 📝 Notas de Desarrollo

- Código modular ES6 con imports/exports
- Sin dependencias de build (vanilla JS)
- Compatible con todos los navegadores modernos
- Optimizado para rendimiento

## 🎓 Propósito Educativo

Este proyecto fue diseñado como herramienta educativa para:
- Comprender la arquitectura de sistemas SCADA
- Visualizar el flujo de datos en sistemas de control
- Practicar con simuladores industriales
- Evaluar conocimientos técnicos sobre SCADA

## 📄 Licencia

Proyecto educativo - Uso libre para fines académicos.

## 👨‍💻 Autor

Sistema desarrollado para Taller de Automatización Industrial - Universidad

---

**Versión**: 1.0.0  
**Última actualización**: 2024

