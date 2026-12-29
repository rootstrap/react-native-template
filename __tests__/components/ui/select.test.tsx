import type { OptionType } from '@/components/ui';
import { cleanup, fireEvent, render, screen, setup } from '@/lib/test-utils';

import { Select } from '../../../src/components/ui/select';

afterEach(cleanup);

describe('Select component ', () => {
  const SELECT_TRIGGER = 'select-trigger';
  const SELECT_LABEL = 'select-label';
  const SELECT_ERROR = 'select-error';
  const options: Array<OptionType> = [
    { value: 'chocolate', label: 'Chocolate' },
    { value: 'strawberry', label: 'Strawberry' },
    { value: 'vanilla', label: 'Vanilla' },
  ];
  it('should render correctly ', async () => {
    const onSelect = jest.fn();
    await render(
      <Select
        label="Select options"
        options={options}
        onSelect={onSelect}
        testID="select"
      />,
    );
    expect(screen.getByTestId(SELECT_TRIGGER)).toBeOnTheScreen();
    expect(screen.getByTestId(SELECT_LABEL)).toBeOnTheScreen();
  });

  it('should render the label correctly ', async () => {
    const onSelect = jest.fn();
    await render(
      <Select
        label="Select"
        options={options}
        onSelect={onSelect}
        testID="select"
      />,
    );
    expect(screen.getByTestId(SELECT_TRIGGER)).toBeOnTheScreen();
    expect(screen.getByTestId(SELECT_LABEL)).toBeOnTheScreen();
    expect(screen.getByTestId(SELECT_LABEL)).toHaveTextContent('Select');
  });

  it('should render the error correctly ', async () => {
    const onSelect = jest.fn();
    await render(
      <Select
        label="Select"
        options={options}
        onSelect={onSelect}
        testID="select"
        error="Please select an option"
      />,
    );
    expect(screen.getByTestId(SELECT_TRIGGER)).toBeOnTheScreen();
    expect(screen.getByTestId(SELECT_ERROR)).toBeOnTheScreen();
    expect(screen.getByTestId(SELECT_ERROR)).toHaveTextContent(
      'Please select an option',
    );
  });

  it('should open options modal on press', async () => {
<<<<<<< HEAD:__tests__/components/ui/select.test.tsx
    setup(
=======
    const { user } = await setup(
>>>>>>> 004452d:src/components/ui/select.test.tsx
      <Select
        label="Select"
        options={options}
        testID="select"
        placeholder="Select an option"
      />,
    );

    const selectTrigger = screen.getByTestId(SELECT_TRIGGER);
    fireEvent.press(selectTrigger);

    expect(screen.getByTestId('select-item-chocolate')).toBeOnTheScreen();
    expect(screen.getByTestId('select-item-strawberry')).toBeOnTheScreen();
    expect(screen.getByTestId('select-item-vanilla')).toBeOnTheScreen();
  });

  it('should call onSelect on selecting an option', async () => {
    const onSelect = jest.fn();

    const { user } = await setup(
      <Select options={options} onSelect={onSelect} testID="select" />,
    );

    const selectTrigger = screen.getByTestId('select-trigger');
    await user.press(selectTrigger);

    const optionModal = screen.getByTestId('select-modal');
    await user.press(optionModal);

    const optionItem1 = screen.getByTestId('select-item-chocolate');
    await user.press(optionItem1);

    expect(onSelect).toHaveBeenCalledWith(options[0].value);
  });
});
