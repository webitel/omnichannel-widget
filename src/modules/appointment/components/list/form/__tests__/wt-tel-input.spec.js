import { mount } from '@vue/test-utils';
import WtTelInput from '../wt-tel-input.vue';

describe('WtTelInput', () => {
  it('selects country without network requests', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn(() => Promise.reject(new Error('jest')));
    const wrapper = mount(WtTelInput, {
      computed: { config: () => ({ view: { lang: 'ua' } }) },
    });
    await wrapper.vm.$nextTick();
    expect(global.fetch).not.toHaveBeenCalled();
    expect(wrapper.findComponent({ name: 'vue-tel-input' }).vm.activeCountryCode).toBe('UA');
    global.fetch = originalFetch;
  });
});
