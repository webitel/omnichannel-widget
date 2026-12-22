import MessageStatus from '../enums/MessageStatus.enum';
import hasOwn from '../../../app/scripts/hasOwn';

const MESSAGE_FIELDS = Object.freeze([
  'id',
  'type',
  'text',
  'file',
  'buttons',
  'from',
  'createdAt',
  'error',
]);
const DEFAULT_SENDING_TIMEOUT = 5;
const MAX_TIMER_DELAY = 2 ** 31 - 1;

export default class Message {
  /*
    We mark this property as private (_), but do not use private modifier (#)
    because Vue needs to see this property to make getter reactive somehow
   */
  _notSent = false;

  constructor(msg) {
    if (msg.id) {
      this.#initMessage(msg);
    } else {
      this.#initPreview(msg);
    }
  }

  get preview() {
    return !this.id;
  }

  get status() {
    if (this._notSent) return MessageStatus.ERROR;
    if (this.seq) return MessageStatus.SENDING;
    return MessageStatus.SENT;
  }

  #initMessage(message) {
    MESSAGE_FIELDS.forEach((field) => {
      if (hasOwn(message, field)) this[field] = message[field];
    });
  }

  #initPreview(message) {
    this.createdAt = new Date().setSeconds(0);
    this.#initMessage(message);
    this.seq = message.seq;
  }

  setSendingTimeout(timeout = DEFAULT_SENDING_TIMEOUT) {
    const seconds = Number(timeout);
    const delay = Number.isFinite(seconds) && seconds >= 0
      ? Math.min(seconds * 1000, MAX_TIMER_DELAY)
      : DEFAULT_SENDING_TIMEOUT * 1000;
    return new Promise((resolve) => {
      setTimeout(() => {
        this._notSent = true;
        resolve();
      }, delay);
    });
  }
}
