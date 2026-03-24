import { WebSocketServer } from 'ws';

console.log('Realtime service started');

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws: any) => {
  console.log('Client connected');
  
  ws.on('message', (message: string) => {
    console.log('Received:', message);
    ws.send(`Echo: ${message}`);
  });
  
  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

console.log('WebSocket server running on port 8080');
