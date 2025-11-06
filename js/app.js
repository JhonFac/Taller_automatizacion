// ============================================
// APP.JS - Versión sin módulos ES6 (funciona sin servidor)
// ============================================

// Variables globales
let simulatorInstance = null;

// ============================================
// NIVEL CONTROLLER
// ============================================

class NivelController {
  constructor() {
    this.currentLevel = 50;
    this.targetLevel = 50;
    this.onUpdateCallback = null;
    this.animationFrame = null;
    this.isAnimating = false;
  }
  
  setTarget(target) {
    this.targetLevel = Math.max(0, Math.min(100, target));
    if (!this.isAnimating) {
      this.animate();
    }
  }
  
  setOnUpdate(callback) {
    this.onUpdateCallback = callback;
  }
  
  animate() {
    this.isAnimating = true;
    
    const update = () => {
      const diff = this.targetLevel - this.currentLevel;
      const threshold = 0.1;
      
      if (Math.abs(diff) > threshold) {
        const speed = 0.1;
        this.currentLevel += diff * speed;
        
        if (this.onUpdateCallback) {
          this.onUpdateCallback(this.currentLevel);
        }
        
        this.animationFrame = requestAnimationFrame(update);
      } else {
        this.currentLevel = this.targetLevel;
        if (this.onUpdateCallback) {
          this.onUpdateCallback(this.currentLevel);
        }
        this.isAnimating = false;
      }
    };
    
    update();
  }
  
  stop() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.isAnimating = false;
    }
  }
}

// ============================================
// ARQUITECTURA
// ============================================

function initArquitectura() {
  console.log('Inicializando arquitectura...');
  const diagramContainer = document.getElementById('arquitecturaDiagram');
  if (!diagramContainer) {
    console.error('No se encontró el contenedor del diagrama');
    return;
  }
  
  createArchitectureDiagram(diagramContainer);
  initTooltips();
  initRealTimeUpdates();
}

function setSimulatorInstance(simulator) {
  simulatorInstance = simulator;
}

function createArchitectureDiagram(container) {
  console.log('Creando diagrama de arquitectura...');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '700');
  svg.setAttribute('viewBox', '0 0 1200 700');
  svg.setAttribute('class', 'diagram-svg');
  
  // Define arrow markers and filters
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  
  // Create glow filter
  const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  filter.setAttribute('id', 'glow');
  const feGaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  feGaussianBlur.setAttribute('stdDeviation', '3');
  feGaussianBlur.setAttribute('result', 'coloredBlur');
  const feMerge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge');
  const feMergeNode1 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
  feMergeNode1.setAttribute('in', 'coloredBlur');
  const feMergeNode2 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
  feMergeNode2.setAttribute('in', 'SourceGraphic');
  feMerge.appendChild(feMergeNode1);
  feMerge.appendChild(feMergeNode2);
  filter.appendChild(feGaussianBlur);
  filter.appendChild(feMerge);
  defs.appendChild(filter);
  
  // Arrow markers
  const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
  marker.setAttribute('id', 'arrowhead');
  marker.setAttribute('markerWidth', '10');
  marker.setAttribute('markerHeight', '10');
  marker.setAttribute('refX', '9');
  marker.setAttribute('refY', '3');
  marker.setAttribute('orient', 'auto');
  const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  polygon.setAttribute('points', '0 0, 10 3, 0 6');
  polygon.setAttribute('fill', '#0066cc');
  marker.appendChild(polygon);
  defs.appendChild(marker);
  
  const markerControl = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
  markerControl.setAttribute('id', 'arrowhead-control');
  markerControl.setAttribute('markerWidth', '10');
  markerControl.setAttribute('markerHeight', '10');
  markerControl.setAttribute('refX', '9');
  markerControl.setAttribute('refY', '3');
  markerControl.setAttribute('orient', 'auto');
  const polygonControl = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  polygonControl.setAttribute('points', '0 0, 10 3, 0 6');
  polygonControl.setAttribute('fill', '#00a86b');
  markerControl.appendChild(polygonControl);
  defs.appendChild(markerControl);
  
  svg.appendChild(defs);
  
  // Level 1: Field Level (bottom) - Más espacio
  const sensorNivel = createComponent(svg, 150, 600, 140, 90, '#dc3545', 'Sensor de Nivel', 'Transmisor 4-20 mA', 'sensor');
  const bombaLlenado = createComponent(svg, 910, 600, 140, 90, '#dc3545', 'Bomba de Llenado', 'Actuador', 'bomba');
  
  // Level 2: Control Level (middle) - Centrado
  const plc = createComponent(svg, 530, 400, 160, 110, '#0066cc', 'PLC', 'Módulo I/O Analógico', 'plc');
  
  // Level 3: Supervision Level (top) - Más espacio horizontal
  const servidorSCADA = createComponent(svg, 180, 110, 150, 100, '#00a86b', 'Servidor SCADA', 'Ethernet', 'servidor');
  const baseDatos = createComponent(svg, 480, 180, 110, 60, '#00a86b', 'Base de Datos', 'Histórica', 'database');
  const estacionOperador = createComponent(svg, 880, 110, 150, 100, '#00a86b', 'Estación Operador', 'Cliente SCADA', 'operador');
  
  // Data flow arrows - Ajustadas para nuevo layout
  createDataFlow(svg, 290, 645, 530, 455, '#0066cc', 'sensor-to-plc');
  const flowControl = createDataFlow(svg, 690, 455, 910, 645, '#00a86b', 'plc-to-bomba');
  flowControl.setAttribute('marker-end', 'url(#arrowhead-control)');
  
  createDataFlow(svg, 530, 400, 530, 250, '#0066cc', 'plc-to-db');
  createDataFlow(svg, 530, 250, 325, 200, '#0066cc', 'db-to-server');
  createDataFlow(svg, 530, 250, 885, 200, '#0066cc', 'db-to-operator');
  
  // Protocol labels - Reposicionadas
  createProtocolLabel(svg, 410, 550, '4-20 mA', 'sensor-label');
  createProtocolLabel(svg, 250, 325, 'Modbus TCP', 'protocol-label-1');
  createProtocolLabel(svg, 730, 325, 'Modbus TCP', 'protocol-label-2');
  
  // Network line - Ajustada
  createNetworkLine(svg, 330, 120, 880, 120);
  
  // Value displays - Reposicionadas
  createValueDisplay(svg, 150, 690, 'Nivel: 50%', 'sensor-value');
  createValueDisplay(svg, 910, 690, 'Estado: OFF', 'bomba-value');
  createValueDisplay(svg, 530, 510, 'Procesando...', 'plc-value');
  
  container.appendChild(svg);
  console.log('Diagrama creado exitosamente');
  
  // Add interactive handlers
  addComponentInteraction(sensorNivel, 'Sensor de Nivel', 
    'Transmisor analógico que convierte el nivel del tanque en señal eléctrica 4-20 mA. El rango 4 mA corresponde a 0% y 20 mA a 100% del nivel.');
  
  addComponentInteraction(bombaLlenado, 'Bomba de Llenado', 
    'Actuador controlado por el PLC que llena el tanque. Se activa/desactiva según la lógica de control del PLC.');
  
  addComponentInteraction(plc, 'PLC', 
    'Controlador lógico programable que procesa señales del sensor y controla la bomba. Incluye módulo de entradas/salidas analógicas para manejar señales 4-20 mA.');
  
  addComponentInteraction(servidorSCADA, 'Servidor SCADA', 
    'Servidor central que gestiona la supervisión y control del sistema mediante conexión Ethernet con el PLC usando Modbus TCP.');
  
  addComponentInteraction(baseDatos, 'Base de Datos Histórica', 
    'Almacena datos históricos de variables del proceso (nivel, estado de bomba, alarmas) con timestamps para análisis posterior.');
  
  addComponentInteraction(estacionOperador, 'Estación de Operador', 
    'Interfaz gráfica (HMI) para monitoreo y control del operador. Permite visualizar el estado del sistema y tomar acciones.');
  
  // Make pump clickable to toggle
  bombaLlenado.addEventListener('click', () => {
    if (simulatorInstance) {
      simulatorInstance.toggleBomba();
    }
  });
}

function createComponent(svg, x, y, width, height, color, title, subtitle, id) {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('class', 'component');
  group.setAttribute('data-title', title);
  group.setAttribute('data-description', subtitle);
  group.setAttribute('data-id', id);
  group.setAttribute('style', 'cursor: pointer;');
  
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', x);
  rect.setAttribute('y', y);
  rect.setAttribute('width', width);
  rect.setAttribute('height', height);
  rect.setAttribute('rx', '10');
  rect.setAttribute('fill', color);
  rect.setAttribute('stroke', '#fff');
  rect.setAttribute('stroke-width', '2');
  rect.setAttribute('opacity', '0.85');
  rect.setAttribute('filter', 'url(#glow)');
  
  const titleText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  titleText.setAttribute('x', x + width / 2);
  titleText.setAttribute('y', y + height / 2 - 12);
  titleText.setAttribute('class', 'component-text');
  titleText.setAttribute('font-size', '15');
  titleText.setAttribute('font-weight', '700');
  titleText.setAttribute('text-anchor', 'middle');
  titleText.setAttribute('fill', '#fff');
  titleText.textContent = title;
  
  const subtitleText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  subtitleText.setAttribute('x', x + width / 2);
  subtitleText.setAttribute('y', y + height / 2 + 10);
  subtitleText.setAttribute('class', 'component-label');
  subtitleText.setAttribute('font-size', '12');
  subtitleText.setAttribute('text-anchor', 'middle');
  subtitleText.setAttribute('fill', '#fff');
  subtitleText.setAttribute('opacity', '0.9');
  subtitleText.textContent = subtitle;
  
  group.appendChild(rect);
  group.appendChild(titleText);
  group.appendChild(subtitleText);
  svg.appendChild(group);
  
  return group;
}

function createDataFlow(svg, x1, y1, x2, y2, color, id) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1);
  line.setAttribute('y1', y1);
  line.setAttribute('x2', x2);
  line.setAttribute('y2', y2);
  line.setAttribute('class', 'data-flow');
  line.setAttribute('id', id);
  line.setAttribute('stroke', color);
  line.setAttribute('stroke-width', '3');
  line.setAttribute('stroke-dasharray', '12,6');
  line.setAttribute('marker-end', 'url(#arrowhead)');
  line.setAttribute('opacity', '0.7');
  svg.appendChild(line);
  
  for (let i = 0; i < 4; i++) {
    createParticle(svg, x1, y1, x2, y2, i * 800, color);
  }
  
  return line;
}

function createParticle(svg, x1, y1, x2, y2, delay, color) {
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('r', '5');
  circle.setAttribute('fill', color || '#ffd700');
  circle.setAttribute('class', 'data-particle');
  circle.setAttribute('cx', x1);
  circle.setAttribute('cy', y1);
  
  const distance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  const duration = distance / 1.5;
  
  const animate = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
  animate.setAttribute('attributeName', 'cx');
  animate.setAttribute('from', x1);
  animate.setAttribute('to', x2);
  animate.setAttribute('dur', `${duration/100}s`);
  animate.setAttribute('repeatCount', 'indefinite');
  animate.setAttribute('begin', `${delay/1000}s`);
  
  const animateY = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
  animateY.setAttribute('attributeName', 'cy');
  animateY.setAttribute('from', y1);
  animateY.setAttribute('to', y2);
  animateY.setAttribute('dur', `${duration/100}s`);
  animateY.setAttribute('repeatCount', 'indefinite');
  animateY.setAttribute('begin', `${delay/1000}s`);
  
  circle.appendChild(animate);
  circle.appendChild(animateY);
  svg.appendChild(circle);
  
  return circle;
}

function createProtocolLabel(svg, x, y, text, id) {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  if (id) group.setAttribute('id', id);
  
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', x - 45);
  rect.setAttribute('y', y - 15);
  rect.setAttribute('width', '90');
  rect.setAttribute('height', '30');
  rect.setAttribute('rx', '5');
  rect.setAttribute('fill', 'rgba(255, 215, 0, 0.25)');
  rect.setAttribute('stroke', '#ffd700');
  rect.setAttribute('stroke-width', '2');
  
  const labelText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  labelText.setAttribute('x', x);
  labelText.setAttribute('y', y + 5);
  labelText.setAttribute('class', 'protocol-label');
  labelText.setAttribute('font-size', '12');
  labelText.setAttribute('font-weight', '700');
  labelText.setAttribute('text-anchor', 'middle');
  labelText.setAttribute('fill', '#ffd700');
  labelText.textContent = text;
  
  group.appendChild(rect);
  group.appendChild(labelText);
  svg.appendChild(group);
  
  return group;
}

function createValueDisplay(svg, x, y, text, id) {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('id', id);
  group.setAttribute('class', 'value-display');
  
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', x - 60);
  rect.setAttribute('y', y - 12);
  rect.setAttribute('width', '120');
  rect.setAttribute('height', '24');
  rect.setAttribute('rx', '5');
  rect.setAttribute('fill', 'rgba(26, 26, 46, 0.9)');
  rect.setAttribute('stroke', '#0066cc');
  rect.setAttribute('stroke-width', '1.5');
  
  const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  textElement.setAttribute('x', x);
  textElement.setAttribute('y', y + 5);
  textElement.setAttribute('font-size', '11');
  textElement.setAttribute('font-weight', '600');
  textElement.setAttribute('text-anchor', 'middle');
  textElement.setAttribute('fill', '#00a86b');
  textElement.textContent = text;
  
  group.appendChild(rect);
  group.appendChild(textElement);
  svg.appendChild(group);
  
  return group;
}

function createNetworkLine(svg, x1, y1, x2, y2) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1);
  line.setAttribute('y1', y1);
  line.setAttribute('x2', x2);
  line.setAttribute('y2', y2);
  line.setAttribute('stroke', '#00a86b');
  line.setAttribute('stroke-width', '3');
  line.setAttribute('stroke-dasharray', '8,4');
  line.setAttribute('opacity', '0.6');
  svg.appendChild(line);
}

function addComponentInteraction(component, title, description) {
  component.addEventListener('mouseenter', () => {
    const rect = component.querySelector('rect');
    if (rect) {
      rect.setAttribute('opacity', '1');
      rect.setAttribute('stroke-width', '3');
    }
    component.setAttribute('transform', 'scale(1.05)');
    component.setAttribute('transform-origin', 'center');
  });
  
  component.addEventListener('mouseleave', () => {
    const rect = component.querySelector('rect');
    if (rect) {
      rect.setAttribute('opacity', '0.85');
      rect.setAttribute('stroke-width', '2');
    }
    component.setAttribute('transform', 'scale(1)');
  });
  
  component.addEventListener('click', (e) => {
    e.stopPropagation();
    showComponentInfo(title, description, e);
  });
}

function showComponentInfo(title, description, event) {
  let infoPanel = document.querySelector('.component-info-panel');
  if (!infoPanel) {
    infoPanel = document.createElement('div');
    infoPanel.className = 'component-info-panel';
    document.body.appendChild(infoPanel);
  }
  
  infoPanel.innerHTML = `
    <div class="info-panel-header">
      <h3>${title}</h3>
      <button class="info-panel-close" onclick="this.parentElement.parentElement.style.display='none'">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="info-panel-content">
      <p>${description}</p>
    </div>
  `;
  
  infoPanel.style.display = 'block';
  infoPanel.style.left = event ? (event.pageX + 20) + 'px' : '50%';
  infoPanel.style.top = event ? (event.pageY + 20) + 'px' : '50%';
  
  setTimeout(() => {
    document.addEventListener('click', function closePanel(e) {
      if (!infoPanel.contains(e.target)) {
        infoPanel.style.display = 'none';
        document.removeEventListener('click', closePanel);
      }
    });
  }, 100);
}

function initTooltips() {
  // Tooltips functionality
}

function initRealTimeUpdates() {
  setInterval(() => {
    if (simulatorInstance) {
      updateDiagramValues();
    }
  }, 500);
}

function updateDiagramValues() {
  if (!simulatorInstance) return;
  
  const sensorValue = document.querySelector('#sensor-value text');
  if (sensorValue) {
    const nivel = simulatorInstance.nivel || 0;
    const signal = 4 + (nivel / 100) * 16;
    sensorValue.textContent = `Nivel: ${nivel.toFixed(1)}% (${signal.toFixed(2)} mA)`;
  }
  
  const bombaValue = document.querySelector('#bomba-value text');
  const bombaComponent = document.querySelector('[data-id="bomba"]');
  if (bombaValue && bombaComponent) {
    const estado = simulatorInstance.bombaActiva ? 'ON' : 'OFF';
    bombaValue.textContent = `Estado: ${estado}`;
    
    const rect = bombaComponent.querySelector('rect');
    if (rect) {
      rect.setAttribute('fill', simulatorInstance.bombaActiva ? '#00a86b' : '#dc3545');
      if (simulatorInstance.bombaActiva) {
        rect.setAttribute('opacity', '1');
        rect.setAttribute('stroke', '#00ff88');
      } else {
        rect.setAttribute('opacity', '0.85');
        rect.setAttribute('stroke', '#fff');
      }
    }
  }
  
  const plcValue = document.querySelector('#plc-value text');
  if (plcValue) {
    const nivel = simulatorInstance.nivel || 0;
    const alarma = simulatorInstance.alarmaActiva;
    
    let status = `Lectura: ${nivel.toFixed(1)}%`;
    if (alarma) {
      status += ' | ALARMA';
      plcValue.setAttribute('fill', '#dc3545');
    } else {
      plcValue.setAttribute('fill', '#00a86b');
    }
    plcValue.textContent = status;
  }
  
  const flowSensor = document.querySelector('#sensor-to-plc');
  const flowControl = document.querySelector('#plc-to-bomba');
  
  if (flowSensor) {
    flowSensor.setAttribute('opacity', simulatorInstance.bombaActiva ? '0.9' : '0.5');
  }
  
  if (flowControl) {
    flowControl.setAttribute('opacity', simulatorInstance.bombaActiva ? '0.9' : '0.3');
  }
}

// ============================================
// SCADA SIMULATOR
// ============================================

function initScadaSimulator() {
  console.log('Inicializando simulador...');
  simulatorInstance = new ScadaSimulator();
  simulatorInstance.init();
  setSimulatorInstance(simulatorInstance);
}

class ScadaSimulator {
  constructor() {
    this.nivel = 50;
    this.bombaActiva = false;
    this.alarmaActiva = false;
    this.alarmaReset = true;
    this.historico = [];
    this.eventos = [];
    this.chart = null;
    this.updateInterval = null;
    this.nivelController = null;
    this.loadState();
  }
  
  init() {
    console.log('Inicializando componentes del simulador...');
    this.initChart();
    this.initControls();
    this.initNivelController();
    this.updateDisplay();
    this.updateBombaDisplay();
    this.updateAlarmaDisplay();
    this.startSimulation();
    this.loadHistorico();
    this.registrarEvento('info', 'Sistema SCADA inicializado');
    console.log('Simulador inicializado correctamente');
  }
  
  initChart() {
    const ctx = document.getElementById('chartNivel');
    if (!ctx) {
      console.error('No se encontró el canvas del gráfico');
      return;
    }
    
    if (typeof Chart === 'undefined') {
      console.error('Chart.js no está cargado');
      return;
    }
    
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Nivel (%)',
          data: [],
          borderColor: '#0066cc',
          backgroundColor: 'rgba(0, 102, 204, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#0066cc',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: {
              color: '#eee',
              font: {
                size: 12,
                family: 'Roboto'
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(26, 26, 46, 0.95)',
            titleColor: '#0066cc',
            bodyColor: '#eee',
            borderColor: '#0066cc',
            borderWidth: 1,
            padding: 12
          }
        },
        scales: {
          x: {
            ticks: {
              color: '#aaa',
              maxTicksLimit: 10
            },
            grid: {
              color: 'rgba(0, 102, 204, 0.1)'
            }
          },
          y: {
            min: 0,
            max: 100,
            ticks: {
              color: '#aaa',
              stepSize: 20
            },
            grid: {
              color: 'rgba(0, 102, 204, 0.1)'
            }
          }
        },
        animation: {
          duration: 750
        }
      }
    });
    
    const now = new Date();
    for (let i = 299; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 1000);
      this.chart.data.labels.push(time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      this.chart.data.datasets[0].data.push(this.nivel);
    }
    this.chart.update('none');
    
    this.historico = this.chart.data.datasets[0].data.map((nivel, index) => ({
      timestamp: new Date(now.getTime() - (299 - index) * 1000).toISOString(),
      nivel: nivel,
      bombaActiva: this.bombaActiva,
      alarmaActiva: false
    }));
  }
  
  initControls() {
    console.log('Inicializando controles...');
    const btnBomba = document.getElementById('btnBomba');
    const btnResetAlarma = document.getElementById('btnResetAlarma');
    const btnExportar = document.getElementById('btnExportar');
    
    // Botón de bomba
    if (btnBomba) {
      console.log('Botón bomba encontrado, agregando listener...');
      btnBomba.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Click en botón bomba detectado');
        this.toggleBomba();
      });
    } else {
      console.error('ERROR: No se encontró el botón btnBomba');
    }
    
    // Botón reset alarma
    if (btnResetAlarma) {
      btnResetAlarma.addEventListener('click', () => this.resetAlarma());
    }
    
    // Botón exportar
    if (btnExportar) {
      btnExportar.addEventListener('click', () => this.exportarHistorico());
    }
    
    // Slider de nivel manual
    const nivelSlider = document.getElementById('nivelSlider');
    const sliderValue = document.getElementById('sliderValue');
    
    if (nivelSlider) {
      // Sincronizar slider con nivel actual
      nivelSlider.value = this.nivel;
      if (sliderValue) {
        sliderValue.textContent = this.nivel.toFixed(1) + '%';
      }
      
      // Evento cuando se mueve el slider
      let nivelAnterior = this.nivel;
      nivelSlider.addEventListener('input', (e) => {
        const nuevoNivel = parseFloat(e.target.value);
        nivelAnterior = this.nivel;
        this.nivel = nuevoNivel;
        this.nivelController.setTarget(nuevoNivel);
        
        if (sliderValue) {
          sliderValue.textContent = nuevoNivel.toFixed(1) + '%';
        }
        
        // Actualizar todo inmediatamente
        this.updateDisplay();
        this.updateChart(true); // Forzar actualización del gráfico
        this.checkAlarmas();
        this.saveState();
        
        // Solo registrar evento si el cambio es significativo (> 1%)
        if (Math.abs(nuevoNivel - nivelAnterior) > 1) {
          this.registrarEvento('info', `Nivel ajustado manualmente a ${nuevoNivel.toFixed(1)}%`);
        }
      });
      
      console.log('Slider de nivel inicializado');
    }
    
    // Botones de valores rápidos del slider
    const btnSliderMin = document.getElementById('btnSliderMin');
    const btnSlider25 = document.getElementById('btnSlider25');
    const btnSlider50 = document.getElementById('btnSlider50');
    const btnSlider75 = document.getElementById('btnSlider75');
    const btnSliderMax = document.getElementById('btnSliderMax');
    
    if (btnSliderMin && nivelSlider) {
      btnSliderMin.addEventListener('click', () => {
        nivelSlider.value = 0;
        nivelSlider.dispatchEvent(new Event('input'));
      });
    }
    
    if (btnSlider25 && nivelSlider) {
      btnSlider25.addEventListener('click', () => {
        nivelSlider.value = 25;
        nivelSlider.dispatchEvent(new Event('input'));
      });
    }
    
    if (btnSlider50 && nivelSlider) {
      btnSlider50.addEventListener('click', () => {
        nivelSlider.value = 50;
        nivelSlider.dispatchEvent(new Event('input'));
      });
    }
    
    if (btnSlider75 && nivelSlider) {
      btnSlider75.addEventListener('click', () => {
        nivelSlider.value = 75;
        nivelSlider.dispatchEvent(new Event('input'));
      });
    }
    
    if (btnSliderMax && nivelSlider) {
      btnSliderMax.addEventListener('click', () => {
        nivelSlider.value = 100;
        nivelSlider.dispatchEvent(new Event('input'));
      });
    }
    
    console.log('Controles inicializados');
  }
  
  initNivelController() {
    this.nivelController = new NivelController();
    this.nivelController.setOnUpdate((nivel) => {
      this.nivel = nivel;
      this.updateDisplay();
      this.checkAlarmas();
      this.updateChart();
      this.saveState();
    });
  }
  
  startSimulation() {
    this.updateInterval = setInterval(() => {
      this.update();
    }, 1000);
  }
  
  update() {
    if (this.bombaActiva) {
      const increment = 2 + (Math.random() - 0.5) * 0.5;
      this.nivelController.setTarget(this.nivel + increment);
    } else {
      this.nivelController.setTarget(this.nivel - 1);
    }
    
    if (this.nivel >= 100 && this.bombaActiva) {
      this.toggleBomba();
      this.registrarEvento('info', 'Bomba detenida automáticamente - Nivel máximo alcanzado');
    }
    
    if (this.nivel <= 0) {
      this.nivel = 0;
      this.nivelController.setTarget(0);
    }
    
    this.checkAlarmas();
    this.updateChart();
    this.saveState();
  }
  
  toggleBomba() {
    console.log('toggleBomba llamado, estado actual:', this.bombaActiva);
    this.bombaActiva = !this.bombaActiva;
    console.log('Nuevo estado bomba:', this.bombaActiva);
    this.updateBombaDisplay();
    
    const evento = this.bombaActiva ? 'Bomba encendida' : 'Bomba apagada';
    this.registrarEvento('info', evento);
  }
  
  updateBombaDisplay() {
    const btnBomba = document.getElementById('btnBomba');
    const btnBombaText = document.getElementById('btnBombaText');
    const ledBomba = document.getElementById('ledBomba');
    const ledBombaText = document.getElementById('ledBombaText');
    const varEstado = document.getElementById('varEstado');
    
    if (btnBomba) {
      btnBomba.className = this.bombaActiva ? 'btn-bomba btn-on' : 'btn-bomba btn-off';
      btnBombaText.textContent = this.bombaActiva ? 'APAGAR' : 'ENCENDER';
    }
    
    if (ledBomba) {
      if (this.bombaActiva) {
        ledBomba.classList.add('active');
        ledBombaText.textContent = 'BOMBA ENCENDIDA';
      } else {
        ledBomba.classList.remove('active');
        ledBombaText.textContent = 'BOMBA APAGADA';
      }
    }
    
    if (varEstado) {
      varEstado.textContent = this.bombaActiva ? 'ENCENDIDA' : 'APAGADA';
    }
  }
  
  checkAlarmas() {
    const previousAlarma = this.alarmaActiva;
    
    if (this.nivel >= 90 && this.alarmaReset) {
      this.alarmaActiva = true;
    } else if (this.nivel <= 85) {
      this.alarmaActiva = false;
      this.alarmaReset = true;
    }
    
    if (previousAlarma !== this.alarmaActiva) {
      if (this.alarmaActiva) {
        this.activarAlarma();
      } else {
        this.desactivarAlarma();
      }
    }
    
    this.updateAlarmaDisplay();
  }
  
  activarAlarma() {
    this.registrarEvento('alarma', `ALARMA: Nivel crítico ${this.nivel.toFixed(1)}%`);
  }
  
  desactivarAlarma() {
    this.registrarEvento('info', 'Alarma desactivada - Nivel normalizado');
  }
  
  resetAlarma() {
    this.alarmaReset = false;
    this.alarmaActiva = false;
    this.updateAlarmaDisplay();
    this.registrarEvento('info', 'Alarma reseteada manualmente');
  }
  
  updateAlarmaDisplay() {
    const alarmaBar = document.getElementById('alarmaBar');
    const btnResetAlarma = document.getElementById('btnResetAlarma');
    const varAlarma = document.getElementById('varAlarma');
    
    if (alarmaBar) {
      alarmaBar.style.display = this.alarmaActiva ? 'flex' : 'none';
    }
    
    if (btnResetAlarma) {
      btnResetAlarma.style.display = this.alarmaActiva ? 'block' : 'none';
    }
    
    if (varAlarma) {
      if (this.alarmaActiva) {
        varAlarma.textContent = 'CRÍTICO';
        varAlarma.classList.add('alarma');
      } else {
        varAlarma.textContent = 'NORMAL';
        varAlarma.classList.remove('alarma');
      }
    }
  }
  
  updateDisplay() {
    const nivelValor = document.getElementById('nivelValor');
    const varNivel = document.getElementById('varNivel');
    const nivelLiquido = document.getElementById('nivelLiquido');
    const ondaAgua = document.getElementById('ondaAgua');
    const nivelSlider = document.getElementById('nivelSlider');
    const sliderValue = document.getElementById('sliderValue');
    
    const nivelTexto = `${this.nivel.toFixed(1)}%`;
    
    if (nivelValor) {
      nivelValor.textContent = nivelTexto;
    }
    
    if (varNivel) {
      varNivel.textContent = nivelTexto;
    }
    
    // Sincronizar slider
    if (nivelSlider) {
      nivelSlider.value = this.nivel;
    }
    if (sliderValue) {
      sliderValue.textContent = nivelTexto;
    }
    
    if (nivelLiquido) {
      const maxHeight = 290;
      const height = (this.nivel / 100) * maxHeight;
      const y = 350 - height;
      
      nivelLiquido.setAttribute('height', height);
      nivelLiquido.setAttribute('y', y);
    }
    
    if (ondaAgua && this.nivel > 0) {
      const maxHeight = 290;
      const height = (this.nivel / 100) * maxHeight;
      const y = 350 - height;
      ondaAgua.setAttribute('d', `M 55 ${y} Q 150 ${y-5} 245 ${y}`);
      ondaAgua.style.display = this.bombaActiva ? 'block' : 'none';
    }
  }
  
  updateChart(forceUpdate = false) {
    if (!this.chart) return;
    
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    // Si es actualización forzada (desde slider), agregar punto inmediatamente
    if (forceUpdate) {
      this.chart.data.labels.push(timeLabel);
      this.chart.data.datasets[0].data.push(this.nivel);
    } else {
      // Actualización normal (cada segundo)
      this.chart.data.labels.push(timeLabel);
      this.chart.data.datasets[0].data.push(this.nivel);
    }
    
    // Mantener solo últimos 300 puntos (5 minutos)
    if (this.chart.data.labels.length > 300) {
      this.chart.data.labels.shift();
      this.chart.data.datasets[0].data.shift();
    }
    
    this.historico.push({
      timestamp: now.toISOString(),
      nivel: this.nivel,
      bombaActiva: this.bombaActiva,
      alarmaActiva: this.alarmaActiva
    });
    
    if (this.historico.length > 3600) {
      this.historico.shift();
    }
    
    // Actualizar gráfico con animación suave
    this.chart.update({
      duration: forceUpdate ? 300 : 750
    });
  }
  
  registrarEvento(tipo, descripcion) {
    const timestamp = new Date();
    const evento = {
      timestamp: timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      tipo: tipo,
      descripcion: descripcion
    };
    
    this.eventos.push(evento);
    
    if (this.eventos.length > 50) {
      this.eventos.shift();
    }
    
    this.updateEventosDisplay();
  }
  
  updateEventosDisplay() {
    const eventosList = document.getElementById('eventosList');
    if (!eventosList) return;
    
    eventosList.innerHTML = '';
    
    const eventosRecientes = this.eventos.slice(-10).reverse();
    
    eventosRecientes.forEach(evento => {
      const eventoItem = document.createElement('div');
      eventoItem.className = `evento-item ${evento.tipo}`;
      eventoItem.innerHTML = `
        <span class="evento-timestamp">[${evento.timestamp}]</span>
        <span class="evento-descripcion">${evento.descripcion}</span>
      `;
      eventosList.appendChild(eventoItem);
    });
    
    eventosList.scrollTop = 0;
  }
  
  exportarHistorico() {
    const data = {
      eventos: this.eventos,
      historico: this.historico.slice(-1000),
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scada_historico_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    this.registrarEvento('info', 'Histórico exportado');
  }
  
  saveState() {
    const state = {
      nivel: this.nivel,
      bombaActiva: this.bombaActiva,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('scada_state', JSON.stringify(state));
  }
  
  loadState() {
    const saved = localStorage.getItem('scada_state');
    if (saved) {
      try {
        const state = JSON.parse(saved);
        this.nivel = state.nivel || 50;
        this.bombaActiva = state.bombaActiva || false;
      } catch (e) {
        console.error('Error loading state:', e);
      }
    }
  }
  
  loadHistorico() {
    if (this.historico.length === 0) {
      const saved = localStorage.getItem('scada_historico');
      if (saved) {
        try {
          const savedData = JSON.parse(saved);
          this.historico = savedData.slice(-1000);
        } catch (e) {
          console.error('Error loading historico:', e);
        }
      }
    }
  }
}

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }
  
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
    });
  });
  
  window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('.section');
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      const sectionId = section.getAttribute('id');
      
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);
  
  document.querySelectorAll('.section').forEach(section => {
    observer.observe(section);
  });
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  try {
    console.log('Inicializando aplicación SCADA...');
    
    initNavigation();
    initArquitectura();
    initScadaSimulator();
    initSmoothScroll();
    initScrollAnimations();
    
    console.log('Aplicación SCADA inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la aplicación:', error);
    alert('Error al cargar la aplicación. Por favor, verifica la consola para más detalles.');
  }
});

