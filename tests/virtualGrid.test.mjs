import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BUFFER_TILES_PER_SIDE,
  computeVirtualWindow,
} from '../src/lib/virtualGrid.js';

const base = { columns: 4, rowHeight: 60, rowGap: 10, total: 365 };
const rowsHeight = (rows) => rows * 60 + Math.max(0, rows - 1) * 10;

test('empty list renders nothing', () => {
  const win = computeVirtualWindow({ ...base, scrollTop: 0, viewportHeight: 300, total: 0 });
  assert.equal(win.startIndex, 0);
  assert.equal(win.endIndex, 0);
  assert.equal(win.padTop, 0);
  assert.equal(win.padBottom, 0);
});

test('short list is rendered in full with no padding', () => {
  const win = computeVirtualWindow({ ...base, scrollTop: 0, viewportHeight: 300, total: 5 });
  assert.equal(win.startIndex, 0);
  assert.equal(win.endIndex, 5);
  assert.equal(win.padTop, 0);
  assert.equal(win.padBottom, 0);
});

test('buffer defaults to 25 tiles per side', () => {
  assert.equal(BUFFER_TILES_PER_SIDE, 25);
});

test('at the top: visible rows plus the bottom buffer only', () => {
  const win = computeVirtualWindow({ ...base, scrollTop: 0, viewportHeight: 300 });
  assert.equal(win.totalRows, Math.ceil(365 / 4));
  // viewport 300 / stride 70 => 5 visible rows (20 tiles); buffer 25/4 => 7 rows (28 tiles)
  assert.equal(win.startIndex, 0);
  assert.equal(win.endIndex, (5 + 7) * 4);
  assert.equal(win.padTop, 0);
  assert.equal(win.padBottom, (win.totalRows - 12) * 70);
});

test('middle: window covers the viewport with buffer on both sides', () => {
  const win = computeVirtualWindow({ ...base, scrollTop: 700, viewportHeight: 300 });
  // first visible row = floor(700/70) = 10; last visible = ceil(1000/70) = 15
  assert.equal(win.startRow, 10 - 7);
  assert.equal(win.endRow, 15 + 7);
  assert.equal(win.startIndex, 12);
  assert.equal(win.endIndex, 88);
});

test('grid offset shifts the rows counted as visible', () => {
  const plain = computeVirtualWindow({ ...base, scrollTop: 703, viewportHeight: 300 });
  const offset = computeVirtualWindow({ ...base, scrollTop: 703, viewportHeight: 300, gridTop: 3 });
  assert.deepEqual(offset, plain);
});

test('bottom is clamped to the last item', () => {
  const win = computeVirtualWindow({ ...base, scrollTop: 99999, viewportHeight: 300 });
  assert.equal(win.endIndex, 365);
  assert.equal(win.endRow, win.totalRows);
  assert.equal(win.padBottom, 0);
  assert.ok(win.endIndex - win.startIndex <= 4 * (Math.ceil(300 / 70) + 1 + 7));
});

test('padding + rendered rows exactly reproduce the full grid height', () => {
  for (const columns of [1, 2, 4, 5, 7, 12]) {
    for (const total of [1, 5, 365, 1095]) {
      for (const scrollTop of [0, 13, 250, 999, 5000, 99999]) {
        const win = computeVirtualWindow({
          columns,
          rowHeight: 60,
          rowGap: 10,
          total,
          scrollTop,
          viewportHeight: 420,
        });
        const renderedRows = win.endRow - win.startRow;
        assert.equal(
          win.padTop + rowsHeight(renderedRows) + win.padBottom,
          rowsHeight(win.totalRows),
          `columns=${columns} total=${total} scrollTop=${scrollTop}`,
        );
        assert.equal(win.startIndex, win.startRow * columns);
        assert.equal(win.endIndex, Math.min(total, win.endRow * columns));
      }
    }
  }
});

test('window stays bounded for the x3 list (1,095 items)', () => {
  for (const columns of [5, 7, 14]) {
    const win = computeVirtualWindow({
      columns,
      rowHeight: 50,
      rowGap: 6,
      total: 1095,
      scrollTop: 3000,
      viewportHeight: 500,
    });
    const bufferRows = Math.ceil(25 / columns);
    const visibleRows = Math.ceil(500 / 56) + 1;
    assert.ok(win.endRow - win.startRow <= visibleRows + 2 * bufferRows);
  }
});
