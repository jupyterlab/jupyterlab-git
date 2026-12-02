import { Dialog } from '@jupyterlab/apputils';
import { nullTranslator } from '@jupyterlab/translation';
import '@testing-library/jest-dom';
import { act, screen } from '@testing-library/react';
import 'jest';
import { showDetails } from '../notifications';

describe('showDetails', () => {
  const trans = nullTranslator.load('jupyterlab-git');

  afterEach(() => {
    act(() => Dialog.flush());
  });

  it('preserves line breaks and indentation in Git output', async () => {
    const output = 'Updating abc123..def456\nFast-forward\n example.txt | 1 +';

    act(() => {
      showDetails(output, trans).actions?.[0].callback(new MouseEvent('click'));
    });

    const details = await screen.findByText(/Updating abc123/);
    expect(details.tagName).toBe('PRE');
    expect(details).toHaveStyle({ whiteSpace: 'pre-wrap' });
    expect(details.textContent).toBe(output);
  });
});
