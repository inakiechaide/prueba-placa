import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Typography, Box, Card, CardContent, Snackbar, Alert, CircularProgress } from '@mui/material';
import { PowerSettingsNew } from '@mui/icons-material';
import MQTTConnection from './services/mqttService';
import ServoControl from './components/ServoControl';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9',
    },
    secondary: {
      main: '#f48fb1',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
  },
});

function App() {
  const [connectionStatus, setConnectionStatus] = useState('Conectando...');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeMQTT = async () => {
      try {
        await MQTTConnection.connect();
        setConnectionStatus('Conectado');
      } catch (err) {
        setError('Error al conectar con el servidor MQTT');
        console.error('Error de conexión:', err);
        setConnectionStatus('Desconectado');
      } finally {
        setLoading(false);
      }
    };

    initializeMQTT();

    return () => {
      MQTTConnection.disconnect();
    };
  }, []);

  const handleCloseError = () => {
    setError(null);
  };

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" bgcolor="background.default">
          <Box textAlign="center">
            <CircularProgress size={60} thickness={4} />
            <Typography variant="h6" sx={{ mt: 2 }}>Conectando al servidor...</Typography>
          </Box>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Card elevation={6}>
          <CardContent>
            <Box textAlign="center" mb={4}>
              <PowerSettingsNew sx={{ fontSize: 48, mb: 2 }} color="primary" />
              <Typography variant="h4" component="h1" gutterBottom>
                Control de Servo
              </Typography>
              <Typography 
                color={connectionStatus === 'Conectado' ? 'success.main' : 'error.main'}
                gutterBottom
                sx={{ fontWeight: 'medium' }}
              >
                Estado: {connectionStatus}
              </Typography>
            </Box>
            
            <ServoControl />
          </CardContent>
        </Card>
      </Container>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseError} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default App;
