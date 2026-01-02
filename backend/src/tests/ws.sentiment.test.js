// backend/src/tests/ws.sentiment.test.js
const { setupSentimentWebSocket } = require('../ws/sentimentWs');
const http = require('http');
const WebSocket = require('ws');

describe('sentiment WebSocket', () => {
  let server;
  let port;

  beforeAll((done) => {
    server = http.createServer();
    server.listen(0, () => {
      port = server.address().port;
      setupSentimentWebSocket(server);
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  it('sends connected message on client connect', (done) => {
    const url = `ws://127.0.0.1:${port}/ws/sentiment`;
    const client = new WebSocket(url);

    client.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      expect(msg.type).toBe('connected');
      client.close();
      done();
    });
  });
});
