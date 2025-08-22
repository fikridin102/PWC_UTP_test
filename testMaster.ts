import WebSocket, { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  console.log('Worker connected!');
  ws.send('Hello Worker!');

  ws.on('message', (msg) => {
    console.log('Received from worker:', msg.toString());
  });
});

console.log('Master test server running on ws://<MASTER_IP>:8080');
