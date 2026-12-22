import MessageEvents from '../enums/MessageEvents.enum';
import WebsocketController from '../WebsocketController';

describe('WebsocketController', () => {
  it('passes parsed frame to callback', () => {
    const msgCallback = jest.fn();
    new WebsocketController({ url: 'wss://jest', msgCallback })._wsOnMessage({ data: '{"a":1}' });
    expect(msgCallback).toHaveBeenCalledWith({ type: MessageEvents.MESSAGE, data: { a: 1 } });
  });

  it('skips frame which is not JSON', () => {
    jest.spyOn(console, 'error').mockImplementationOnce(() => {});
    const msgCallback = jest.fn();
    const controller = new WebsocketController({ url: 'wss://jest', msgCallback });
    expect(() => controller._wsOnMessage({ data: '<html>' })).not.toThrow();
    expect(msgCallback).not.toHaveBeenCalled();
  });
});
