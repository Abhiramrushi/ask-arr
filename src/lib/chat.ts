export type Mode = 'recruiter' | 'explore';
export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export async function streamChat(message: string, mode: Mode, history: ChatMessage[], onToken: (text: string) => void, signal?: AbortSignal) {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const response = await fetch(`${base}/api/chat/stream`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
    body: JSON.stringify({ message, mode, history: history.slice(-12) }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || 'Could not connect to Ask ARR. Check that the API is running.');
  }
  if (!response.body) throw new Error('Streaming is not available in this browser.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n'); buffer = events.pop() || '';
    for (const event of events) {
      const line = event.split('\n').find(part => part.startsWith('data: '));
      if (!line) continue;
      const data = line.slice(6);
      if (data === '[DONE]') return;
      const parsed = JSON.parse(data);
      if (parsed.error) throw new Error(parsed.error);
      if (parsed.text) onToken(parsed.text);
    }
  }
}
