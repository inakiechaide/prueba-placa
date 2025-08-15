# Control de Servo con MQTT

Aplicación web para controlar un servo motor a través de MQTT. La aplicación se conecta a un broker MQTT (HiveMQ Cloud) y permite controlar un servo en 4 posiciones predefinidas: 0°, 30°, 60° y 180°.

## Características

- Interfaz de usuario intuitiva y responsiva
- Control del servo en 4 posiciones predefinidas
- Retroalimentación en tiempo real del estado del servo
- Diseño moderno con Material-UI
- Conexión segura MQTT con WebSockets

## Requisitos

- Node.js (v14 o superior)
- npm o yarn
- Cuenta en [HiveMQ Cloud](https://www.hivemq.com/mqtt-cloud-broker/)

## Configuración

1. Clona el repositorio:
   ```bash
   git clone git@github.com:inakiechaide/prueba-placa.git
   cd prueba-placa/frontend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Configura las variables de entorno:
   Crea un archivo `.env` en la carpeta `frontend` con el siguiente contenido:
   ```
   REACT_APP_MQTT_BROKER=wss://51e714b72522419fb79f9d2dd4091edb.s1.eu.hivemq.cloud:8884/mqtt
   REACT_APP_MQTT_USERNAME=inakiechaide
   REACT_APP_MQTT_PASSWORD=1Forever
   ```

## Despliegue en Vercel

1. Haz fork de este repositorio en tu cuenta de GitHub
2. Ve a [Vercel](https://vercel.com) y haz clic en "New Project"
3. Importa el repositorio forkeado
4. Configura el proyecto:
   - Framework: Create React App
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`
   - Install Command: `npm install`
5. Añade las variables de entorno en la configuración del proyecto en Vercel
6. Haz clic en "Deploy"

## Uso

1. Asegúrate de que tu ESP32 esté encendido y conectado a Internet
2. Abre la aplicación web desplegada en Vercel
3. Usa los botones para controlar la posición del servo

## Estructura del Proyecto

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   └── ServoControl.js
│   ├── services/
│   │   └── mqttService.js
│   ├── App.js
│   └── index.js
├── .env
└── package.json
```

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.
