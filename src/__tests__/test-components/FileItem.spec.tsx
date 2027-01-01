import { nullTranslator } from '@jupyterlab/translation';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import 'jest';
import * as React from 'react';
import { FileItem, IFileItemProps } from '../../components/FileItem';
import { checkboxLabelStyle } from '../../style/FileItemStyle';
import { fileLabelStyle } from '../../style/FilePathStyle';

describe('FileItem', () => {
  const trans = nullTranslator.load('jupyterlab_git');

  const props: IFileItemProps = {
    contextMenu: () => {},
    file: {
      x: '',
      y: 'M',
      to: 'some/file/path/file-name',
      from: '',
      is_binary: null,
      status: null
    },
    model: null as any,
    onDoubleClick: () => {},
    selected: false,
    setSelection: file => {},
    style: {},
    trans
  };

  describe('#render()', () => {
    it('should let a long file name shrink instead of clipping actions', () => {
      // Flex items refuse to shrink below their content by default, so
      // without min-width: 0 the label pushes the hover actions and the
      // status badge out of a narrow sidebar instead of ellipsizing.
      const ruleFor = (className: string): string => {
        for (const sheet of Array.from(document.styleSheets)) {
          for (const rule of Array.from(sheet.cssRules)) {
            if (rule.cssText.startsWith(`.${className} `)) {
              return rule.cssText;
            }
          }
        }
        return '';
      };
      expect(ruleFor(checkboxLabelStyle)).toContain('min-width: 0');
      expect(ruleFor(fileLabelStyle)).toContain('min-width: 0');
    });

    it('should display the full path on hover', () => {
      render(<FileItem {...props} />);
      expect(
        screen.getAllByTitle('some/file/path/file-name • Modified')
      ).toHaveLength(1);
    });
  });
});
