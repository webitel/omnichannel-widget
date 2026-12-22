import MessageStatus from '../../enums/MessageStatus.enum';
import MessageType from '../../enums/MessageType.enum';
import Message from '../Message.class';

describe('Message class', () => {
  it('inits as message (with id)', () => {
    const msg = { id: 1 };
    expect(new Message(msg).createdAt).toBeFalsy();
  });
  it('inits as as preview (without id)', () => {
    const msg = { text: 'jest' };
    expect(new Message(msg).createdAt).toBeTruthy();
  });
  it('computes "status" getter as Error if notSent is true', async () => {
    const msg = new Message({});
    await msg.setSendingTimeout(0);
    expect(msg.status).toBe(MessageStatus.ERROR);
  });
  it('correclty computes "preview" getter for message', async () => {
    const msg = new Message({ id: 123 });
    expect(msg.preview).toBe(false);
  });

  let input;
  let output;

  beforeEach(() => {
    input = { id: 1, text: 'jest' };
    output = { id: 1, text: 'jest', _notSent: false, };
  });

  it('correctly parses Text message (MessageType.TEXT)', () => {
    input.type = MessageType.TEXT;
    output.type = MessageType.TEXT;
    expect(new Message(input)).toEqual(output);
  });
  it('correctly parses File message (MessageType.FILE)', () => {
    input.type = MessageType.FILE;
    output.type = MessageType.FILE;
    expect(new Message(input)).toEqual(output);
  });
  it('correctly parses Contact message (MessageType.CONTACT)', () => {
    input.type = MessageType.CONTACT;
    output.type = MessageType.CONTACT;
    expect(new Message(input)).toEqual(output);
  });
  it('correctly parses Joined message (MessageType.JOINED)', () => {
    input.type = MessageType.JOINED;
    output.type = MessageType.JOINED;
    expect(new Message(input)).toEqual(output);
  });
  it('correctly parses Left message (MessageType.LEFT)', () => {
    input.type = MessageType.LEFT;
    output.type = MessageType.LEFT;
    expect(new Message(input)).toEqual(output);
  });
  it('correctly parses Closed message (MessageType.CLOSED)', () => {
    input.type = MessageType.CLOSED;
    output.type = MessageType.CLOSED;
    expect(new Message(input)).toEqual(output);
  });

  it('takes only known fields', () => {
    const msg = JSON.parse('{"id":1,"text":"jest","status":"read","preview":true,"_notSent":true,"seq":7,"__proto__":{"a":1}}');
    const message = new Message(msg);
    expect(message).toEqual({ id: 1, text: 'jest', _notSent: false });
    expect(message).toBeInstanceOf(Message);
    expect(message.a).toBeUndefined();
  });

  it('keeps fields of outgoing message', () => {
    const message = new Message({ type: MessageType.FILE, file: { id: 1 }, seq: 3 });
    expect(Object.keys(message).sort()).toEqual(['_notSent', 'createdAt', 'file', 'seq', 'type']);
  });

  it.each([
    [2, 2000],
    ['2', 2000],
    ['jest', 5000],
    [-1, 5000],
    [undefined, 5000],
    [1e12, 2 ** 31 - 1],
  ])('timeout %p is %d ms', (timeout, delay) => {
    const spy = jest.spyOn(global, 'setTimeout').mockImplementationOnce(() => {});
    new Message({}).setSendingTimeout(timeout);
    expect(spy).toHaveBeenCalledWith(expect.any(Function), delay);
    spy.mockRestore();
  });
});
