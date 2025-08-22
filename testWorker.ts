import WebSocket from 'ws';

const MASTER_IP = '192.168.0.62'; // Replace with your Master IP
const ws = new WebSocket(`ws://${MASTER_IP}:8080`);

ws.on('open', () => {
  console.log('Connected to Master!');
  ws.send('Hello Master!');
});

ws.on('message', (msg) => {
  console.log('Received from Master:', msg.toString());
});

ws.on('error', (err) => {
  console.error('Connection failed:', err.message);
});
