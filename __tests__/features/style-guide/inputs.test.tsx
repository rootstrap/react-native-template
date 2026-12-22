import { Inputs } from '@/features/style-guide/components/inputs';
import { fireEvent, render, screen } from '@/lib/test-utils';

async function renderInputsComponent() {
  return await render(<Inputs />);
}

function expectTextToBeVisible(text: string) {
  expect(screen.getByText(text)).toBeTruthy();
}

async function testCheckboxInteraction() {
  const checkbox = screen.getByLabelText('accept terms of condition');

  // Initial state should be unchecked
  expect(checkbox.props.accessibilityState.checked).toBe(false);

  // Click checkbox
  await fireEvent.press(checkbox);

  // Should be checked after click
  expect(checkbox.props.accessibilityState.checked).toBe(true);
}

async function testRadioButtonInteraction() {
  const radioButton = screen.getByLabelText('radio button');

  // Initial state should be unchecked
  expect(radioButton.props.accessibilityState.checked).toBe(false);

  // Click radio button
  await fireEvent.press(radioButton);

  // Should be checked after click
  expect(radioButton.props.accessibilityState.checked).toBe(true);
}

async function testSwitchInteraction() {
  const switchElement = screen.getByLabelText('switch');

  // Initial state should be unchecked
  expect(switchElement.props.accessibilityState.checked).toBe(false);

  // Click switch
  await fireEvent.press(switchElement);

  // Should be checked after click
  expect(switchElement.props.accessibilityState.checked).toBe(true);
}

describe('Inputs component', () => {
  it('should render the title', async () => {
    await renderInputsComponent();
    expectTextToBeVisible('Form');
  });

  it('should render all input types', async () => {
    await renderInputsComponent();

    // Check for input labels
    expectTextToBeVisible('Default');
    expectTextToBeVisible('Error');
    expectTextToBeVisible('Focused');
    // Use getAllByText and check the first one exists
    expect(screen.getAllByText('Select').length).toBeGreaterThan(0);
  });

  it('should render error message for error input', async () => {
    await renderInputsComponent();
    expectTextToBeVisible('This is a message error');
  });

  it('should render checkbox component', async () => {
    await renderInputsComponent();
    expectTextToBeVisible('checkbox');
  });

  it('should render radio button component', async () => {
    await renderInputsComponent();
    expectTextToBeVisible('radio button');
  });

  it('should render switch component', async () => {
    await renderInputsComponent();
    expectTextToBeVisible('switch');
  });

  it('should handle checkbox interaction', async () => {
    await renderInputsComponent();
    await testCheckboxInteraction();
  });

  it('should handle radio button interaction', async () => {
    await renderInputsComponent();
    await testRadioButtonInteraction();
  });

  it('should handle switch interaction', async () => {
    await renderInputsComponent();
    await testSwitchInteraction();
  });
});
