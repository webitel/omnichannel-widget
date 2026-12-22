import { shallowMount } from '@vue/test-utils';
import MessageAttachment from '../message-attachment.vue';

describe('Message Attachment', () => {
  const stubs = { WtIcon: true };

  const file = {};

  it('renders a component', () => {
    const wrapper = shallowMount(MessageAttachment, {
      propsData: { file },
      stubs,
    });
    expect(wrapper.exists()).toBe(true);
  });

  it('downloads file by its link', () => {
    const wrapper = shallowMount(MessageAttachment, {
      propsData: { file: { url: 'https://example.com/file' } },
      stubs,
    });
    const link = {
      click: jest.fn(),
    };
    jest.spyOn(document, 'createElement')
        .mockImplementationOnce(() => link);
    wrapper.vm.downloadDocument();
    expect(link.click).toHaveBeenCalled();
    expect(link.href).toBe('https://example.com/file');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it.each(['javascript:void(0)', 'data:text/html,jest', undefined])('does not follow %j', (url) => {
    const wrapper = shallowMount(MessageAttachment, { propsData: { file: { url } }, stubs });
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    wrapper.vm.downloadDocument();
    expect(click).not.toHaveBeenCalled();
    click.mockRestore();
  });
});
