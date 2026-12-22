import { shallowMount } from '@vue/test-utils';
import ErrorSection from '../error-section.vue';

describe('ErrorSection', () => {
  const mountSection = (error) => shallowMount(ErrorSection, {
    computed: { error: () => error },
    mocks: { $te: () => false },
  });

  it('shows server error', () => {
    const wrapper = mountSection({ status: 'Bad Request', detail: 'No slot' });
    expect(wrapper.text()).toContain('Bad Request');
    expect(wrapper.text()).toContain('No slot');
  });

  it('shows message of an error without status', () => {
    const error = Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' });
    expect(mountSection(error).text()).toContain('Network Error');
  });
});
