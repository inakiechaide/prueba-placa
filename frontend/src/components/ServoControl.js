import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Paper, Grid } from '@mui/material';
import { Power, PowerOff, PowerSettingsNew } from '@mui/icons-material';
import MQTTConnection from '../services/mqttService';

const SERVO_POSITIONS = [
  { angle: 0, label: 'Apagado', color: 'error' },
  { angle: 30, label: 'Piloto', color: 'warning' },
  { angle: 60, label: 'Mínimo', color: 'info' },
  { angle: 180, label: 'Máximo', color: 'success' },
];

const ServoControl = () => {
  const [currentAngle, setCurrentAngle] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Desconectado');

  useEffect(() => {
    const handleMessage = (topic, message) => {
      if (topic === 'motor/feedback') {
        try {
          const data = JSON.parse(message.toString());
          setStatusMessage(data.message);
          
          // Extraer el ángulo del mensaje si está disponible
          if (data.message && data.message.includes('Servo movido a')) {
            const angleMatch = data.message.match(/Servo movido a (\d+)/);
            if (angleMatch && angleMatch[1]) {
              setCurrentAngle(parseInt(angleMatch[1], 10));
            }
          }
        } catch (e) {
          console.error('Error al procesar el mensaje:', e);
        }
      }
    };

    MQTTConnection.subscribe('motor/feedback', handleMessage);
    setIsConnected(MQTTConnection.isConnected);
    setStatusMessage('Conectado al servidor MQTT');

    return () => {
      MQTTConnection.unsubscribe('motor/feedback', handleMessage);
    };
  }, []);

  const handlePositionChange = (angle) => {
    if (!isConnected) {
      setStatusMessage('Error: No hay conexión con el servidor MQTT');
      return;
    }

    const success = MQTTConnection.publish('motor/angle', angle.toString());
    if (success) {
      setCurrentAngle(angle);
      setStatusMessage(`Enviando comando: ${angle}°`);
    } else {
      setStatusMessage('Error al enviar el comando');
    }
  };

  const getPositionLabel = (angle) => {
    const position = SERVO_POSITIONS.find(pos => pos.angle === angle);
    return position ? position.label : 'Personalizado';
  };

  return (
    <Box>
      <Typography variant="h6" align="center" gutterBottom>
        Control de Posición del Servo
      </Typography>
      
      <Grid container spacing={2} justifyContent="center" sx={{ mb: 3 }}>
        {SERVO_POSITIONS.map((pos) => (
          <Grid item key={pos.angle}>
            <Button
              variant={currentAngle === pos.angle ? 'contained' : 'outlined'}
              color={pos.color}
              onClick={() => handlePositionChange(pos.angle)}
              startIcon={pos.angle === 0 ? <PowerOff /> : <Power />}
              sx={{ minWidth: 120 }}
              size="large"
            >
              {pos.label}
            </Button>
          </Grid>
        ))}
      </Grid>

      <Paper elevation={3} sx={{ p: 2, mt: 2, bgcolor: 'background.paper' }}>
        <Typography variant="subtitle1" gutterBottom>
          Estado: {statusMessage}
        </Typography>
        <Typography variant="body2" color="textSecondary" gutterBottom>
          Posición actual: {currentAngle}° ({getPositionLabel(currentAngle)})
        </Typography>
        <Box
          sx={{
            height: 10,
            bgcolor: 'grey.800',
            borderRadius: 5,
            overflow: 'hidden',
            mt: 1,
          }}
        >
          <Box
            sx={{
              height: '100%',
              width: `${(currentAngle / 180) * 100}%`,
              bgcolor: 'primary.main',
              transition: 'width 0.3s ease-in-out',
            }}
          />
        </Box>
      </Paper>
    </Box>
  );
};

export default ServoControl;
