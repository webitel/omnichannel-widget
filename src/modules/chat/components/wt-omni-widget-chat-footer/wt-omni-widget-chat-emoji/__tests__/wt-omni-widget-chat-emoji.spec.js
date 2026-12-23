import { shallowMount } from '@vue/test-utils';
import emojiDataSource from 'emoji-picker-element-data/en/emojibase/data.json';
import WtOmniWidgetChatEmoji from '../wt-omni-widget-chat-emoji.vue';
import '../../../../../../../tests/unit/mock/indexedDBMock';

describe('WtOmniWidgetChatEmoji', () => {
  it('renders a component', () => {
    const wrapper = shallowMount(WtOmniWidgetChatEmoji);
    expect(wrapper.isVisible()).toBe(true);
  });

  it('takes emoji data from the bundle', () => {
    const wrapper = shallowMount(WtOmniWidgetChatEmoji);
    expect(wrapper.vm.picker.dataSource).toBe(emojiDataSource);
  });
});
