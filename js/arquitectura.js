// ============================================
// ARQUITECTURA.JS - Interactive SCADA Architecture Diagram
// ============================================

let simulatorInstance = null;

export function initArquitectura() {
  const diagramContainer = document.getElementById('arquitecturaDiagram');
  if (!diagramContainer) return;
  
  createArchitectureDiagram(diagramContainer);
  initTooltips();
  initRealTimeUpdates();
}

// Set simulator instance for synchronization
export function setSimulatorInstance(simulator) {
  simulatorInstance = simulator;
}

// ============================================
// CREATE SVG DIAGRAM
// ============================================

function createArchitectureDiagram(container) {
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
  
  // Arrow marker for data flow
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
  
  // Arrow marker for control signals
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
  
  // Level 1: Field Level (bottom)
  const sensorNivel = createComponent(svg, 200, 550, 140, 90, '#dc3545', 'Sensor de Nivel', 'Transmisor 4-20 mA', 'sensor');
  const bombaLlenado = createComponent(svg, 900, 550, 140, 90, '#dc3545', 'Bomba de Llenado', 'Actuador', 'bomba');
  
  // Level 2: Control Level (middle)
  const plc = createComponent(svg, 550, 350, 160, 110, '#0066cc', 'PLC', 'Módulo I/O Analógico', 'plc');
  
  // Level 3: Supervision Level (top)
  const servidorSCADA = createComponent(svg, 300, 120, 150, 100, '#00a86b', 'Servidor SCADA', 'Ethernet', 'servidor');
  const baseDatos = createComponent(svg, 550, 120, 150, 100, '#00a86b', 'Base de Datos', 'Histórica', 'database');
  const estacionOperador = createComponent(svg, 800, 120, 150, 100, '#00a86b', 'Estación Operador', 'Cliente SCADA', 'operador');
  
  // Data flow arrows (sensor readings - blue)
  const flowSensor = createDataFlow(svg, 340, 595, 550, 405, '#0066cc', 'sensor-to-plc');
  
  // Control flow arrows (control signals - green)
  const flowControl = createDataFlow(svg, 690, 405, 900, 595, '#00a86b', 'plc-to-bomba');
  flowControl.setAttribute('marker-end', 'url(#arrowhead-control)');
  
  // Data storage flows
  createDataFlow(svg, 550, 350, 550, 220, '#0066cc', 'plc-to-db');
  createDataFlow(svg, 550, 220, 370, 170, '#0066cc', 'db-to-server');
  createDataFlow(svg, 550, 220, 800, 170, '#0066cc', 'db-to-operator');
  
  // Protocol labels with values
  createProtocolLabel(svg, 445, 500, '4-20 mA', 'sensor-label');
  createProtocolLabel(svg, 300, 285, 'Modbus TCP', 'protocol-label-1');
  createProtocolLabel(svg, 675, 285, 'Modbus TCP', 'protocol-label-2');
  
  // Communication network representation
  createNetworkLine(svg, 370, 170, 800, 170);
  
  // Add value displays
  createValueDisplay(svg, 200, 640, 'Nivel: 50%', 'sensor-value');
  createValueDisplay(svg, 900, 640, 'Estado: OFF', 'bomba-value');
  createValueDisplay(svg, 550, 460, 'Procesando...', 'plc-value');
  
  container.appendChild(svg);
  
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

// ============================================
// COMPONENT CREATION
// ============================================

function createComponent(svg, x, y, width, height, color, title, subtitle, id) {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('class', 'component');
  group.setAttribute('data-title', title);
  group.setAttribute('data-description', subtitle);
  group.setAttribute('data-id', id);
  group.setAttribute('style', 'cursor: pointer;');
  
  // Main rectangle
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
  
  // Title text
  const titleText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  titleText.setAttribute('x', x + width / 2);
  titleText.setAttribute('y', y + height / 2 - 12);
  titleText.setAttribute('class', 'component-text');
  titleText.setAttribute('font-size', '15');
  titleText.setAttribute('font-weight', '700');
  titleText.setAttribute('text-anchor', 'middle');
  titleText.setAttribute('fill', '#fff');
  titleText.textContent = title;
  
  // Subtitle text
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

// ============================================
// DATA FLOW ARROWS
// ============================================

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
  
  // Animated particles along the path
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
  const duration = distance / 1.5; // pixels per second
  
  // Animate along path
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

// ============================================
// PROTOCOL LABELS
// ============================================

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

// ============================================
// VALUE DISPLAYS
// ============================================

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

// ============================================
// NETWORK LINE
// ============================================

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

// ============================================
// COMPONENT INTERACTION
// ============================================

function addComponentInteraction(component, title, description) {
  component.addEventListener('mouseenter', (e) => {
    component.querySelector('rect').setAttribute('opacity', '1');
    component.querySelector('rect').setAttribute('stroke-width', '3');
    component.setAttribute('transform', 'scale(1.05)');
    component.setAttribute('transform-origin', 'center');
  });
  
  component.addEventListener('mouseleave', () => {
    component.querySelector('rect').setAttribute('opacity', '0.85');
    component.querySelector('rect').setAttribute('stroke-width', '2');
    component.setAttribute('transform', 'scale(1)');
  });
  
  component.addEventListener('click', (e) => {
    e.stopPropagation();
    showComponentInfo(title, description, e);
  });
}

function showComponentInfo(title, description, event) {
  // Create or update info panel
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
  infoPanel.style.left = event ? event.pageX + 20 + 'px' : '50%';
  infoPanel.style.top = event ? event.pageY + 20 + 'px' : '50%';
  
  // Close on click outside
  setTimeout(() => {
    document.addEventListener('click', function closePanel(e) {
      if (!infoPanel.contains(e.target)) {
        infoPanel.style.display = 'none';
        document.removeEventListener('click', closePanel);
      }
    });
  }, 100);
}

// ============================================
// TOOLTIPS
// ============================================

function initTooltips() {
  const components = document.querySelectorAll('.component');
  
  components.forEach(component => {
    component.addEventListener('mousemove', (e) => {
      const tooltip = document.querySelector('.component-tooltip');
      if (tooltip && tooltip.classList.contains('visible')) {
        tooltip.style.left = e.pageX + 10 + 'px';
        tooltip.style.top = e.pageY + 10 + 'px';
      }
    });
  });
}

// ============================================
// REAL-TIME UPDATES
// ============================================

function initRealTimeUpdates() {
  setInterval(() => {
    if (simulatorInstance) {
      updateDiagramValues();
    }
  }, 500); // Update every 500ms
}

function updateDiagramValues() {
  if (!simulatorInstance) return;
  
  // Update sensor value
  const sensorValue = document.querySelector('#sensor-value text');
  if (sensorValue) {
    const nivel = simulatorInstance.nivel || 0;
    const signal = 4 + (nivel / 100) * 16; // Convert to 4-20 mA
    sensorValue.textContent = `Nivel: ${nivel.toFixed(1)}% (${signal.toFixed(2)} mA)`;
  }
  
  // Update pump value and appearance
  const bombaValue = document.querySelector('#bomba-value text');
  const bombaComponent = document.querySelector('[data-id="bomba"]');
  if (bombaValue && bombaComponent) {
    const estado = simulatorInstance.bombaActiva ? 'ON' : 'OFF';
    bombaValue.textContent = `Estado: ${estado}`;
    
    // Change color based on state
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
  
  // Update PLC value
  const plcValue = document.querySelector('#plc-value text');
  if (plcValue) {
    const nivel = simulatorInstance.nivel || 0;
    const estadoBomba = simulatorInstance.bombaActiva;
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
  
  // Update flow animations
  const flowSensor = document.querySelector('#sensor-to-plc');
  const flowControl = document.querySelector('#plc-to-bomba');
  
  if (flowSensor) {
    flowSensor.setAttribute('opacity', simulatorInstance.bombaActiva ? '0.9' : '0.5');
  }
  
  if (flowControl) {
    flowControl.setAttribute('opacity', simulatorInstance.bombaActiva ? '0.9' : '0.3');
  }
}
