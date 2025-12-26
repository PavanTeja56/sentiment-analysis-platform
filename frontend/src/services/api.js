const BASE_URL = 'http://localhost:9000/api';

export async function fetchPosts(page = 1, pageSize = 20) {
  const url = `${BASE_URL}/posts?page=${page}&pageSize=${pageSize}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json(); // { items, pagination }
}

export async function fetchStatsSummary() {
  const url = `${BASE_URL}/stats/summary`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch stats summary');
  return res.json(); // { sentiments, emotions, totalPosts }
}

export function connectWebSocket(onMessage) {
  const ws = new WebSocket('ws://localhost:9000/ws/sentiment');

  ws.onopen = () => {
    console.log('Dashboard WebSocket connected');
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (onMessage) onMessage(data);
    } catch (e) {
      console.error('Bad WS message', e);
    }
  };

  ws.onclose = () => {
    console.log('Dashboard WebSocket closed');
  };

  return ws;
}
