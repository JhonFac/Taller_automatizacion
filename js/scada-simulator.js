// ============================================
// SCADA-SIMULATOR.JS - Main Simulation Logic
// ============================================

import { NivelController } from './nivel-controller.js';
import { setSimulatorInstance } from './arquitectura.js';

let simulatorInstance = null;

export function initScadaSimulator() {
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
    
    // Load from localStorage
    this.loadState();
  }
  
  init() {
    this.initChart();
    this.initControls();
    this.initNivelController();
    this.updateDisplay();
    this.updateBombaDisplay();
    this.updateAlarmaDisplay();
    this.startSimulation();
    this.loadHistorico();
    this.registrarEvento('info', 'Sistema SCADA inicializado');
  }
  
  // ============================================
  // CHART INITIALIZATION
  // ============================================
  
  initChart() {
    const ctx = document.getElementById('chartNivel');
    if (!ctx) return;
    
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
    
    // Initialize with current level data for 5 minutes (300 seconds at 1 second intervals)
    const now = new Date();
    for (let i = 299; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 1000);
      this.chart.data.labels.push(time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      this.chart.data.datasets[0].data.push(this.nivel);
    }
    this.chart.update('none');
    
    // Initialize historical data array
    this.historico = this.chart.data.datasets[0].data.map((nivel, index) => ({
      timestamp: new Date(now.getTime() - (299 - index) * 1000).toISOString(),
      nivel: nivel,
      bombaActiva: this.bombaActiva,
      alarmaActiva: false
    }));
  }
  
  // ============================================
  // CONTROLS INITIALIZATION
  // ============================================
  
  initControls() {
    console.log('Inicializando controles...');
    const btnBomba = document.getElementById('btnBomba');
    const btnResetAlarma = document.getElementById('btnResetAlarma');
    const btnExportar = document.getElementById('btnExportar');
    
    if (btnBomba) {
      console.log('Botón bomba encontrado, agregando listener...');
      btnBomba.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Click en botón bomba detectado');
        this.toggleBomba();
      });
      // También agregar como fallback
      btnBomba.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Click (onclick) en botón bomba detectado');
        this.toggleBomba();
      };
    } else {
      console.error('ERROR: No se encontró el botón btnBomba');
    }
    
    if (btnResetAlarma) {
      btnResetAlarma.addEventListener('click', () => this.resetAlarma());
    }
    
    if (btnExportar) {
      btnExportar.addEventListener('click', () => this.exportarHistorico());
    }
    
    console.log('Controles inicializados');
    
    // Double click on tank to manually adjust level
    const tanqueSVG = document.getElementById('tanqueSVG');
    if (tanqueSVG) {
      tanqueSVG.addEventListener('dblclick', () => {
        const nuevoNivel = prompt('Ingrese el nuevo nivel (0-100%):', this.nivel.toFixed(1));
        if (nuevoNivel !== null) {
          const nivel = parseFloat(nuevoNivel);
          if (!isNaN(nivel) && nivel >= 0 && nivel <= 100) {
            this.nivel = nivel;
            this.updateDisplay();
            this.registrarEvento('info', `Nivel ajustado manualmente a ${nivel.toFixed(1)}%`);
          }
        }
      });
    }
  }
  
  // ============================================
  // NIVEL CONTROLLER INITIALIZATION
  // ============================================
  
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
  
  // ============================================
  // SIMULATION LOOP
  // ============================================
  
  startSimulation() {
    this.updateInterval = setInterval(() => {
      this.update();
    }, 1000); // Update every second
  }
  
  update() {
    if (this.bombaActiva) {
      // Pump ON: increase level with some randomness
      const increment = 2 + (Math.random() - 0.5) * 0.5;
      this.nivelController.setTarget(this.nivel + increment);
    } else {
      // Pump OFF: decrease level
      this.nivelController.setTarget(this.nivel - 1);
    }
    
    // Auto-stop pump at 100%
    if (this.nivel >= 100 && this.bombaActiva) {
      this.toggleBomba();
      this.registrarEvento('info', 'Bomba detenida automáticamente - Nivel máximo alcanzado');
    }
    
    // Prevent negative level
    if (this.nivel <= 0) {
      this.nivel = 0;
      this.nivelController.setTarget(0);
    }
    
    this.checkAlarmas();
    this.updateChart();
    this.saveState();
  }
  
  // ============================================
  // PUMP CONTROL
  // ============================================
  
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
  
  // ============================================
  // ALARM SYSTEM
  // ============================================
  
  checkAlarmas() {
    const previousAlarma = this.alarmaActiva;
    
    // Hysteresis: ON at 90%, OFF at 85%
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
  
  // ============================================
  // DISPLAY UPDATE
  // ============================================
  
  updateDisplay() {
    // Update level value
    const nivelValor = document.getElementById('nivelValor');
    const varNivel = document.getElementById('varNivel');
    const nivelLiquido = document.getElementById('nivelLiquido');
    const ondaAgua = document.getElementById('ondaAgua');
    
    const nivelTexto = `${this.nivel.toFixed(1)}%`;
    
    if (nivelValor) {
      nivelValor.textContent = nivelTexto;
    }
    
    if (varNivel) {
      varNivel.textContent = nivelTexto;
    }
    
    // Update liquid level in SVG (tank is 300px tall, starts at y=55)
    if (nivelLiquido) {
      const maxHeight = 290; // 300 - 2*5 (margin)
      const height = (this.nivel / 100) * maxHeight;
      const y = 350 - height; // 350 is bottom of tank (50 + 300)
      
      nivelLiquido.setAttribute('height', height);
      nivelLiquido.setAttribute('y', y);
    }
    
    // Update water wave position
    if (ondaAgua && this.nivel > 0) {
      const maxHeight = 290;
      const height = (this.nivel / 100) * maxHeight;
      const y = 350 - height;
      ondaAgua.setAttribute('d', `M 55 ${y} Q 150 ${y-5} 245 ${y}`);
      ondaAgua.style.display = this.bombaActiva ? 'block' : 'none';
    }
  }
  
  // ============================================
  // CHART UPDATE
  // ============================================
  
  updateChart() {
    if (!this.chart) return;
    
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    // Add new data point
    this.chart.data.labels.push(timeLabel);
    this.chart.data.datasets[0].data.push(this.nivel);
    
    // Keep only last 5 minutes (300 data points)
    if (this.chart.data.labels.length > 300) {
      this.chart.data.labels.shift();
      this.chart.data.datasets[0].data.shift();
    }
    
    // Save to historical data
    this.historico.push({
      timestamp: now.toISOString(),
      nivel: this.nivel,
      bombaActiva: this.bombaActiva,
      alarmaActiva: this.alarmaActiva
    });
    
    // Keep only last hour of data
    if (this.historico.length > 3600) {
      this.historico.shift();
    }
    
    this.chart.update({
      duration: 750
    });
  }
  
  // ============================================
  // EVENT LOG
  // ============================================
  
  registrarEvento(tipo, descripcion) {
    const timestamp = new Date();
    const evento = {
      timestamp: timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      tipo: tipo,
      descripcion: descripcion
    };
    
    this.eventos.push(evento);
    
    // Keep only last 50 events
    if (this.eventos.length > 50) {
      this.eventos.shift();
    }
    
    this.updateEventosDisplay();
  }
  
  updateEventosDisplay() {
    const eventosList = document.getElementById('eventosList');
    if (!eventosList) return;
    
    eventosList.innerHTML = '';
    
    // Show last 10 events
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
    
    // Auto-scroll to top (newest events)
    eventosList.scrollTop = 0;
  }
  
  // ============================================
  // EXPORT DATA
  // ============================================
  
  exportarHistorico() {
    const data = {
      eventos: this.eventos,
      historico: this.historico.slice(-1000), // Last 1000 data points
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
  
  // ============================================
  // LOCAL STORAGE
  // ============================================
  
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
    // Only load if we don't have initialized data
    if (this.historico.length === 0) {
      const saved = localStorage.getItem('scada_historico');
      if (saved) {
        try {
          const savedData = JSON.parse(saved);
          // Keep only last 1000 points
          this.historico = savedData.slice(-1000);
        } catch (e) {
          console.error('Error loading historico:', e);
        }
      }
    }
  }
}

