import { afterEach, describe, expect, it, vi } from 'vitest';
import { streamChat } from './chat';

afterEach(() => vi.unstubAllGlobals());

describe('streamChat', () => {
  it('sends the selected mode and assembles streamed text deltas', async () => {
    const body = new ReadableStream({ start(controller) {
      controller.enqueue(new TextEncoder().encode('data: {"text":"Hello "}\n\ndata: {"text":"there"}\n\ndata: [DONE]\n\n'));
      controller.close();
    }});
    const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const received: string[] = [];
    await streamChat('hi', 'explore', [], token => received.push(token));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ message: 'hi', mode: 'explore' });
    expect(received.join('')).toBe('Hello there');
  });

  it('surfaces API validation errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: 'Too many requests' }), { status: 429 })));
    await expect(streamChat('hi', 'recruiter', [], () => {})).rejects.toThrow('Too many requests');
  });
});
