import { shallowMount } from '@vue/test-utils';
import WidgetChannel from '../../enums/WidgetChannel.enum';
import SessionState from '../../../modules/call/enums/SessionState.enum';
import WtOmniWidget from '../wt-omni-widget.vue';

import WtOmniWidgetWindow from '../wt-omni-widget-window/wt-omni-widget-window.vue';
import WtOmniWidgetButtonsMenu from '../wt-omni-widget-button/wt-omni-widget-buttons-menu.vue';

const computed = {
  config() {
    return {
      view: {},
    };
  },
};

describe('WtOmniWidget Component', () => {
  jest.spyOn(WtOmniWidget.methods, 'subscribeToNetworkConnectionStatus')
  .mockImplementation(() => {});
  it('renders a component', () => {
    const wrapper = shallowMount(WtOmniWidget, {
      computed,
    });
    expect(wrapper.exists()).toBe(true);
  });

  it('Buttons menu is initially visible, Main Window - is not', () => {
    const wrapper = shallowMount(WtOmniWidget, {
      computed,
    });
    expect(wrapper.findComponent(WtOmniWidgetButtonsMenu).isVisible()).toBe(true);
    expect(wrapper.findComponent(WtOmniWidgetWindow).exists()).toBe(false);
  });

  it('Buttons menu is hiding at its "openWidget" event, Main Window - is visible', async () => {
    const wrapper = shallowMount(WtOmniWidget, {
      computed,
    });
    wrapper.findComponent(WtOmniWidgetButtonsMenu).vm.$emit('open', { channel: WidgetChannel.CHAT });
    await wrapper.vm.$nextTick();
    expect(wrapper.findComponent(WtOmniWidgetButtonsMenu).exists()).toBe(false);
    expect(wrapper.findComponent(WtOmniWidgetWindow).isVisible()).toBe(true);
  });

  describe('captcha badge', () => {
    const id = 'wt-omni-widget-captcha-badge-style';
    const mountWith = (captcha) => shallowMount(WtOmniWidget, {
      computed: { config: () => ({ view: {}, captcha }) },
    });

    afterEach(() => document.getElementById(id)?.remove());

    it('is hidden once if widget captcha has no flag', () => {
      mountWith({});
      mountWith({});
      expect(document.querySelectorAll(`#${id}`)).toHaveLength(1);
    });

    it.each([undefined, { showFlag: true }])('is not touched with captcha %j', (captcha) => {
      mountWith(captcha);
      expect(document.getElementById(id)).toBe(null);
    });
  });

  it.each([
    [{ session: null, sessionState: SessionState.IDLE }, WidgetChannel.CHAT],
    [{ session: {}, sessionState: SessionState.IDLE }, null],
    [{ session: {}, sessionState: SessionState.ACTIVE }, null],
  ])('open timeout with call state %j opens %s', (call, channel) => {
    const wrapper = shallowMount(WtOmniWidget, {
      computed,
      mocks: { $store: { state: { call } } },
    });
    wrapper.vm.openChatByTimeout();
    expect(wrapper.vm.activeChannel).toBe(channel);
  });
});
