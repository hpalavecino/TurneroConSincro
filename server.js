const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Servir archivos estáticos desde la carpeta "public"
app.use(express.static('public'));

// Redirigir la ruta raíz a modulo2.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'modulo2.html'));
});

// Manejar conexiones de Socket.IO
let historial = []; // Almacenar el historial de turnos

io.on('connection', (socket) => {
    console.log('Nuevo cliente conectado');

    // Enviar el estado inicial al cliente
    socket.emit('estadoInicial', { turnoActual: historial[0] || null, historial: historial.slice(0, 5) });

    // Escuchar nuevos turnos
    socket.on('nuevoTurno', (turno) => {
        historial.unshift(turno); // Agregar al inicio del historial
        if (historial.length > 5) {
            historial.pop(); // Mantener solo los últimos 5 turnos
        }

        // Enviar la actualización a todos los clientes
        io.emit('actualizarTurno', { turnoActual: turno, historial: historial.slice(0, 5) });
    });

    // Escuchar cambios en los campos
    socket.on('cambioCampo', (data) => {
        // Retransmitir el cambio a todos los clientes
        io.emit('actualizarCampo', data);
    });
});

// Iniciar el servidor
server.listen(3000, () => {
    console.log('Servidor escuchando en http://localhost:3000');
});