import JsSIP from 'jssip';
import Vue from 'vue';
import Vuex from 'vuex';
import SessionState from '../../enums/SessionState.enum';
import call from '../call';

jest.mock('jssip', () => ({ WebSocketInterface: jest.fn(), UA: jest.fn() }));

Vue.use(Vuex);

describe('call store', () => {
  let store;
  let userAgents;
  let sessions;
  let isConnected;

  const handlers = (index = 0) => userAgents[index].call.mock.calls[0][1].eventHandlers;
  const makeCall = () => store.dispatch('call/MAKE_CALL', { initWithMuted: false });
  const flush = () => new Promise((resolve) => { setTimeout(resolve); });

  beforeEach(() => {
    userAgents = [];
    sessions = [];
    isConnected = true;
    JsSIP.UA.mockReset().mockImplementation(() => {
      const session = { terminate: jest.fn() };
      const userAgent = {
        start: jest.fn(),
        stop: jest.fn(),
        call: jest.fn(() => session),
        on: jest.fn((event, callback) => isConnected && callback()),
      };
      userAgents.push(userAgent);
      sessions.push(session);
      return userAgent;
    });
    store = new Vuex.Store({
      state: { config: { call: { url: 'wss://example.com/sip', id: 'jest' } } },
      modules: {
        call: {
          ...call,
          state: {
            userAgent: null,
            session: null,
            sessionAudio: null,
            sessionState: SessionState.IDLE,
            sessionMute: false,
            sessionDTMF: '',
          },
          modules: { now: { namespaced: true, actions: { SET_NOW_WATCHER: () => {} } } },
        },
      },
    });
  });

  it('does not start second call while the first one is on hold', async () => {
    await makeCall();
    handlers().hold();
    await makeCall();
    expect(JsSIP.UA).toHaveBeenCalledTimes(1);
    expect(store.state.call.session).toBe(sessions[0]);

    await store.dispatch('call/HANGUP');
    expect(sessions[0].terminate).toHaveBeenCalled();
  });

  it('does not start second call before the first one starts ringing', async () => {
    await makeCall();
    await makeCall();
    expect(JsSIP.UA).toHaveBeenCalledTimes(1);
  });

  it('replaces user agent which has not connected yet', async () => {
    isConnected = false;
    makeCall();
    await flush();
    isConnected = true;
    await makeCall();
    expect(userAgents[0].stop).toHaveBeenCalled();
    expect(userAgents[0].call).not.toHaveBeenCalled();
    expect(userAgents[1].call).toHaveBeenCalled();
  });

  it('stops its user agent and allows new call after the end', async () => {
    await makeCall();
    handlers().ended();
    await flush();
    expect(userAgents[0].stop).toHaveBeenCalled();
    expect(store.state.call.userAgent).toBe(null);
    expect(store.state.call.sessionState).toBe(SessionState.IDLE);

    await makeCall();
    expect(userAgents[1].call).toHaveBeenCalled();
  });

  it('keeps single "beforeunload" listener', async () => {
    const add = jest.spyOn(window, 'addEventListener');
    const remove = jest.spyOn(window, 'removeEventListener');
    await makeCall();
    handlers().ended();
    await makeCall();
    const added = add.mock.calls.filter(([event]) => event === 'beforeunload');
    const removed = remove.mock.calls.filter(([event]) => event === 'beforeunload');
    expect(added).toHaveLength(2);
    expect(removed[removed.length - 1][1]).toBe(added[0][1]);
    add.mockRestore();
    remove.mockRestore();
  });

  it('does not expose session globally', async () => {
    await makeCall();
    expect(window.session).toBeUndefined();
  });

  it('session actions do nothing without session', async () => {
    await expect(Promise.all([
      store.dispatch('call/HANGUP'),
      store.dispatch('call/TOGGLE_HOLD'),
      store.dispatch('call/TOGGLE_MUTE'),
      store.dispatch('call/SEND_DTMF', '1'),
      store.dispatch('call/CLOSE_USER_AGENT'),
    ])).resolves.toBeTruthy();
  });
});
