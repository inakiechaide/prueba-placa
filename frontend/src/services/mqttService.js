import mqtt from 'mqtt';

const MQTT_BROKER = 'wss://51e714b72522419fb79f9d2dd4091edb.s1.eu.hivemq.cloud:8884/mqtt';
const MQTT_USERNAME = 'inakiechaide';
const MQTT_PASSWORD = '1Forever';

class MQTTService {
  constructor() {
    this.client = null;
    this.messageHandlers = new Map();
    this.connectionPromise = null;
  }

  async connect() {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        this.client = mqtt.connect(MQTT_BROKER, {
          username: MQTT_USERNAME,
          password: MQTT_PASSWORD,
          clientId: `web-client-${Math.random().toString(16).substr(2, 8)}`,
          clean: true,
          reconnectPeriod: 1000,
          connectTimeout: 30 * 1000,
          rejectUnauthorized: false,
        });

        this.client.on('connect', () => {
          console.log('Conectado al broker MQTT');
          resolve();
        });

        this.client.on('error', (error) => {
          console.error('Error MQTT:', error);
          if (!this.client.connected) {
            reject(error);
          }
        });

        this.client.on('message', (topic, message) => {
          const handlers = this.messageHandlers.get(topic) || [];
          handlers.forEach((handler) => handler(topic, message));
        });

        this.client.on('close', () => {
          console.log('Conexión MQTT cerrada');
        });

        this.client.on('offline', () => {
          console.log('MQTT desconectado');
        });
      } catch (error) {
        console.error('Error de conexión MQTT:', error);
        reject(error);
      }
    });

    return this.connectionPromise;
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      this.client = null;
      this.connectionPromise = null;
    }
  }

  subscribe(topic, callback) {
    if (!this.client) {
      console.error('Cliente MQTT no inicializado');
      return false;
    }

    try {
      this.client.subscribe(topic, { qos: 1 }, (err) => {
        if (err) {
          console.error('Error de suscripción:', err);
          return;
        }
        console.log(`Suscrito a ${topic}`);
      });

      const handlers = this.messageHandlers.get(topic) || new Set();
      handlers.add(callback);
      this.messageHandlers.set(topic, handlers);
      return true;
    } catch (error) {
      console.error('Error al suscribirse al tema:', error);
      return false;
    }
  }

  unsubscribe(topic, callback) {
    if (!this.client) return;

    const handlers = this.messageHandlers.get(topic);
    if (handlers) {
      handlers.delete(callback);
      if (handlers.size === 0) {
        this.client.unsubscribe(topic);
        this.messageHandlers.delete(topic);
      }
    }
  }

  publish(topic, message) {
    if (!this.client || !this.client.connected) {
      console.error('Cliente MQTT no conectado');
      return false;
    }

    try {
      this.client.publish(topic, message, { qos: 1 }, (err) => {
        if (err) {
          console.error('Error al publicar:', err);
        }
      });
      return true;
    } catch (error) {
      console.error('Error al publicar mensaje:', error);
      return false;
    }
  }

  get isConnected() {
    return this.client ? this.client.connected : false;
  }
}

const MQTTConnection = new MQTTService();
export default MQTTConnection;
