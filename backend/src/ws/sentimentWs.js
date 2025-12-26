const { WebSocketServer } = require('ws');

function setupSentimentWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws/sentiment' });

  wss.on('connection', (socket) => {
    console.log('Client connected to /ws/sentiment');

    // 1) Send connection confirmation
    socket.send(
      JSON.stringify({
        type: 'connected',
        message: 'Connected to sentiment stream',
      })
    );

    // Optional: handle client messages
    socket.on('message', (data) => {
      console.log('Received from client:', data.toString());
    });

    socket.on('close', () => {
      console.log('Client disconnected from /ws/sentiment');
    });
  });

  return wss;
}

module.exports = { setupSentimentWebSocket };
