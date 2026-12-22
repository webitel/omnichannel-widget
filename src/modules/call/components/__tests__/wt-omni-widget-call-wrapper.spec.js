import { shallowMount } from '@vue/test-utils';
import SessionState from '../../enums/SessionState.enum';
import CallWrapper from '../wt-omni-widget-call-wrapper.vue';

describe('WtOmniWidgetCallWrapper', () => {
  it.each([
    [SessionState.IDLE, 'call-start'],
    [SessionState.RINGING, 'call-ringing'],
    [SessionState.ACTIVE, 'call-active'],
    [SessionState.HOLD, 'call-active'],
  ])('%s state is shown as %s', (sessionState, view) => {
    const wrapper = shallowMount(CallWrapper, {
      propsData: { namespace: 'call' },
      mocks: { $store: { state: { offline: false, call: { sessionState } } } },
    });
    expect(wrapper.vm.callView).toBe(view);
  });
});
