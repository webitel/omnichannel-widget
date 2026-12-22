import { shallowMount } from '@vue/test-utils';
import MessageGallery from '../message-gallery.vue';

describe('MessageGallery', () => {
  const file = {};

  it('renders a component', () => {
    const wrapper = shallowMount(MessageGallery, {
      propsData: { file },
    });
    expect(wrapper.exists()).toBe(true);
  });

  it.each([
    ['https://example.com/1.png', 'https://example.com/1.png'],
    ['data:image/png;base64,AA==', 'data:image/png;base64,AA=='],
    ['javascript:void(0)', ''],
  ])('uses %s as image source %j', (url, src) => {
    const wrapper = shallowMount(MessageGallery, { propsData: { file: { url } } });
    expect(wrapper.vm.imageUrl).toBe(src);
  });
});
