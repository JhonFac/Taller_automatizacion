# Instrucciones para Ejecutar el Proyecto SCADA

## ⚠️ IMPORTANTE: Necesitas un Servidor Web

Este proyecto usa **módulos ES6 de JavaScript**, lo que significa que **NO puedes abrir el archivo `index.html` directamente** haciendo doble clic. Necesitas ejecutarlo a través de un servidor web.

## 🚀 Opción 1: Servidor Local Simple (RECOMENDADO)

### Python 3 (Windows/Mac/Linux)
```bash
# Navega a la carpeta del proyecto
cd web_taller

# Inicia el servidor
python -m http.server 8000
```

Luego abre en tu navegador: **http://localhost:8000**

### Python 2
```bash
python -m SimpleHTTPServer 8000
```

## 🚀 Opción 2: Node.js

Si tienes Node.js instalado:
```bash
# Instala http-server globalmente (solo una vez)
npm install -g http-server

# En la carpeta del proyecto
http-server -p 8000
```

## 🚀 Opción 3: PHP

Si tienes PHP instalado:
```bash
php -S localhost:8000
```

## 🚀 Opción 4: VS Code Live Server

Si usas Visual Studio Code:
1. Instala la extensión "Live Server"
2. Click derecho en `index.html` → "Open with Live Server"

## 🚀 Opción 5: Brackets Editor

Si usas Brackets:
1. Click derecho en `index.html` → "Live Preview"

## ✅ Verificar que Funciona

1. Abre la consola del navegador (F12)
2. Deberías ver mensajes como:
   - "Inicializando aplicación SCADA..."
   - "Inicializando arquitectura..."
   - "Inicializando simulador..."
   - "Controles inicializados"
   - "Aplicación SCADA inicializada correctamente"

3. Si ves errores en la consola, verifica:
   - Que estés usando un servidor web (no abriendo el archivo directamente)
   - Que todos los archivos estén en las carpetas correctas
   - Que las librerías de CDN se estén cargando (verifica la conexión a internet)

## 🔧 Solución de Problemas

### El botón no funciona
1. Abre la consola del navegador (F12)
2. Verifica que no haya errores en rojo
3. Asegúrate de estar usando un servidor web
4. Verifica que veas los mensajes de inicialización en la consola

### Error de CORS
- Esto significa que estás abriendo el archivo directamente
- Usa siempre un servidor web

### Las librerías no cargan
- Verifica tu conexión a internet (Chart.js y Anime.js se cargan desde CDN)
- O descarga las librerías localmente

## 📝 Nota

Si no puedes usar un servidor web, puedo modificar el código para que funcione sin módulos ES6, pero perderá algunas características de organización del código.

