import { DataGrid, GraphicsContext, TextRenderer } from '@lumino/datagrid';

import { HeaderRenderer } from '../../js/core/headerRenderer';
import { ViewBasedJSONModel } from '../../js/core/viewbasedjsonmodel';
import { DataGenerator } from './testUtils';

test('paints the menu and sort indicator after wrapping a header', () => {
  const column = 'Long column header';
  const model = new ViewBasedJSONModel({
    datasource: DataGenerator.singleCol({
      name: column,
      type: 'number',
      data: [30, 10, 20],
    }).data,
  });
  model.addTransform({ type: 'sort', column, desc: false });
  model.addTransform({ type: 'filter', column, operator: '>', value: 10 });

  const grid = new DataGrid();
  grid.dataModel = model;
  const renderer = new HeaderRenderer({
    grid,
    isLightTheme: true,
    textOptions: { wrapText: true, verticalAlignment: 'top' },
  });
  const textHeight = jest
    .spyOn(TextRenderer, 'measureFontHeight')
    .mockReturnValue(12);
  const filterIcon = jest.spyOn(renderer, 'drawFilterIcon');
  const sortArrow = jest.spyOn(renderer, 'drawSortArrow');
  const fillText = jest.fn();
  const fill = jest.fn();
  const context = document.createElement('canvas').getContext('2d')!;
  Object.assign(context, {
    measureText: (text: string) => ({ width: text.length * 7 }),
    rect: jest.fn(),
    clip: jest.fn(),
    closePath: jest.fn(),
    fillText,
    fill,
  });
  const gc = new GraphicsContext(context);

  try {
    const config = {
      x: 0,
      y: 0,
      width: 62,
      height: 56,
      row: 0,
      column: 0,
      region: 'column-header' as const,
      value: column,
      metadata: {},
    };
    renderer.drawText(gc, config);

    expect(fillText.mock.calls.map((call) => call[0])).toEqual([
      'Long',
      'column',
      'header',
    ]);
    expect(filterIcon).toHaveBeenCalledTimes(1);
    expect(sortArrow).toHaveBeenCalledWith(gc, config, 52, true);
    expect(fill).toHaveBeenCalledTimes(3);
  } finally {
    gc.dispose();
    grid.dispose();
    textHeight.mockRestore();
  }
});
