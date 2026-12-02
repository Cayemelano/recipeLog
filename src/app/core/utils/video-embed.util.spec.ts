import { isPlayerErrorMessage } from './video-embed.util';

describe('isPlayerErrorMessage', () => {
  it('detects YouTube errors', () => {
    expect(isPlayerErrorMessage('{"event":"onError","info":150,"channel":"widget"}')).toBe(true);
    expect(isPlayerErrorMessage('{"event":"onReady","info":null}')).toBe(false);
  });

  it('ignores unrelated messages', () => {
    expect(isPlayerErrorMessage('[tea-sdk]ready')).toBe(false);
    expect(isPlayerErrorMessage('null')).toBe(false);
    expect(isPlayerErrorMessage({ event: 'onError' })).toBe(false);
  });
});
