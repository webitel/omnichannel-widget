import { shallowMount } from '@vue/test-utils';
import WtOmniWidgetFileUpload from '../wt-omni-widget-file-upload.vue';

describe('WtOmniWidgetFileUpload', () => {
  it('renders a component', () => {
    const wrapper = shallowMount(WtOmniWidgetFileUpload);
    expect(wrapper.isVisible()).toBe(true);
  });

  it('does not read content of a file which is not an image', async () => {
    const read = jest.spyOn(FileReader.prototype, 'readAsDataURL');
    const wrapper = shallowMount(WtOmniWidgetFileUpload);
    const file = new File(['jest'], 'jest.txt', { type: 'text/plain' });
    expect(await wrapper.vm.processAttachmentImg(file)).toBe(file);
    expect(read).not.toHaveBeenCalled();
    read.mockRestore();
  });
});
