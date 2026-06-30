export type PixelColor = string | null
export type PixelGrid = PixelColor[][]

export interface PixelArtToSvgOptions {
  pixelSize?: number
  backgroundColor?: string
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function buildRect(x: number, y: number, size: number, fill: string): string {
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${escapeXml(fill)}" />`
}

function validatePixelGrid(grid: PixelGrid): void {
  if (!Array.isArray(grid) || grid.length === 0) {
    throw new Error('Pixel grid must contain at least one row')
  }

  const width = grid[0]?.length ?? 0

  if (width === 0) {
    throw new Error('Pixel grid must contain at least one column')
  }

  for (const row of grid) {
    if (!Array.isArray(row)) {
      throw new Error('Pixel grid must be a 2D array')
    }

    if (row.length !== width) {
      throw new Error('All pixel rows must have the same length')
    }

    for (const pixel of row) {
      if (pixel !== null && typeof pixel !== 'string') {
        throw new Error('Each pixel must be a string color or null')
      }
    }
  }
}

export function pixelArtToSvg(grid: PixelGrid, options: PixelArtToSvgOptions = {}): string {
  validatePixelGrid(grid)

  const pixelSize = options.pixelSize ?? 10

  if (pixelSize <= 0) {
    throw new Error('pixelSize must be greater than 0')
  }

  const rows = grid.length
  const columns = grid[0].length
  const width = columns * pixelSize
  const height = rows * pixelSize
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">`,
  ]

  if (options.backgroundColor) {
    parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${escapeXml(options.backgroundColor)}" />`)
  }

  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < columns; columnIndex += 1) {
      const color = grid[rowIndex][columnIndex]

      if (color === null) {
        continue
      }

      parts.push(buildRect(columnIndex * pixelSize, rowIndex * pixelSize, pixelSize, color))
    }
  }

  parts.push('</svg>')

  return parts.join('\n')
}
