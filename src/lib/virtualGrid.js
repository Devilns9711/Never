/**
 * Windowed (virtualised) grid maths.
 *
 * Low-power phones struggle to lay out and paint 365–1,095 swipeable tiles at
 * once, so the grids only keep a small window of tiles mounted:
 *
 *   visible rows + BUFFER_TILES_PER_SIDE tiles above and below the viewport
 *   (rounded up to whole rows so the CSS grid never gets a ragged row).
 *
 * Spacer padding above and below the window reproduces the exact height of
 * the hidden rows, so the scrollbar, scroll position and layout are identical
 * to a fully rendered grid.
 */
export const BUFFER_TILES_PER_SIDE = 25;

/**
 * @param {object} input
 * @param {number} input.scrollTop      Scroll container's current scrollTop.
 * @param {number} input.viewportHeight Scroll container's visible height.
 * @param {number} [input.gridTop]      Grid's top offset inside the scroll content.
 * @param {number} input.columns        Number of grid columns.
 * @param {number} input.rowHeight      Height of one tile row.
 * @param {number} [input.rowGap]       Gap between rows.
 * @param {number} input.total          Total number of items.
 * @param {number} [input.bufferTiles]  Buffer tiles kept on each side.
 */
export function computeVirtualWindow({
  scrollTop,
  viewportHeight,
  gridTop = 0,
  columns,
  rowHeight,
  rowGap = 0,
  total,
  bufferTiles = BUFFER_TILES_PER_SIDE,
}) {
  const cols = Math.max(1, Math.floor(Number(columns) || 0));
  const safeTotal = Math.max(0, Math.floor(Number(total) || 0));

  if (safeTotal === 0 || !(rowHeight > 0)) {
    return {
      startRow: 0,
      endRow: 0,
      startIndex: 0,
      endIndex: 0,
      totalRows: 0,
      columns: cols,
      stride: 0,
      padTop: 0,
      padBottom: 0,
    };
  }

  const stride = rowHeight + Math.max(0, rowGap);
  const totalRows = Math.ceil(safeTotal / cols);
  const bufferRows = Math.max(1, Math.ceil(Math.max(0, bufferTiles) / cols));

  // Scroll offset relative to the top of the grid (never negative).
  const viewTop = Math.max(0, scrollTop - gridTop);
  const viewHeight = Math.max(0, viewportHeight);

  // Rows intersecting the viewport: [firstVisibleRow, lastVisibleRowExclusive).
  const firstVisibleRow = Math.min(totalRows - 1, Math.floor(viewTop / stride));
  const lastVisibleRowExclusive = Math.min(
    totalRows,
    Math.max(firstVisibleRow + 1, Math.ceil((viewTop + viewHeight) / stride)),
  );

  // Expand by the buffer, clamped to the grid.
  const startRow = Math.max(0, firstVisibleRow - bufferRows);
  const endRow = Math.min(totalRows, lastVisibleRowExclusive + bufferRows);

  return {
    startRow,
    endRow,
    startIndex: startRow * cols,
    endIndex: Math.min(safeTotal, endRow * cols),
    totalRows,
    columns: cols,
    stride,
    // Exact height of the hidden rows on each side. With `stride = rowHeight +
    // rowGap`, padTop + rendered rows + padBottom equals the full grid height.
    padTop: startRow * stride,
    padBottom: (totalRows - endRow) * stride,
  };
}
