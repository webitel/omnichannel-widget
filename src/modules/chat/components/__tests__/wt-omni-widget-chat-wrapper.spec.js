import { createLocalVue, shallowMount } from '@vue/test-utils';
import Vuex from 'vuex';
import chat from '../../store/chat';
import ChatWrapper from '../wt-omni-widget-chat-wrapper.vue';

describe('WtOmniWidgetChatWrapper', () => {
  it('preview shows one message of a bot and one of a visitor', async () => {
    const localVue = createLocalVue();
    localVue.use(Vuex);
    const store = new Vuex.Store({ modules: { chat } });
    shallowMount(ChatWrapper, {
      localVue,
      store,
      propsData: { namespace: 'chat' },
      computed: { config: () => ({}), isPreviewMode: () => 'chat' },
    });
    await new Promise((resolve) => { setTimeout(resolve); });
    expect(store.state.chat.messages.map(store.getters['chat/IS_MY_MESSAGE'])).toEqual([false, true]);
  });
});
