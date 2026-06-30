export interface PixelColor {
  fill: string
  opacity?: number
}

export type PixelGrid = (PixelColor | null)[][]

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

function buildRect(x: number, y: number, width: number, height: number, pixel: PixelColor): string {
  const attributes = [`x="${x}"`, `y="${y}"`, `width="${width}"`, `height="${height}"`, `fill="${escapeXml(pixel.fill)}"`]

  if (pixel.opacity !== undefined && pixel.opacity < 1) {
    attributes.push(`fill-opacity="${pixel.opacity}"`)
  }

  return `<rect ${attributes.join(' ')} />`
}

function pixelsMatch(left: PixelColor | null, right: PixelColor | null): boolean {
  if (left === null || right === null) {
    return false
  }

  return left.fill === right.fill && left.opacity === right.opacity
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
      if (pixel === null) {
        continue
      }

      if (typeof pixel !== 'object' || pixel === null) {
        throw new Error('Each pixel must be an object with a fill string or null')
      }

      if (typeof pixel.fill !== 'string') {
        throw new Error('Each pixel fill must be a string')
      }

      if (pixel.opacity !== undefined) {
        if (typeof pixel.opacity !== 'number' || pixel.opacity < 0 || pixel.opacity > 1) {
          throw new Error('Each pixel opacity must be a number between 0 and 1')
        }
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
    let columnIndex = 0

    while (columnIndex < columns) {
      const pixel = grid[rowIndex][columnIndex]

      if (pixel === null) {
        columnIndex += 1
        continue
      }

      const runStart = columnIndex

      while (columnIndex + 1 < columns && pixelsMatch(pixel, grid[rowIndex][columnIndex + 1])) {
        columnIndex += 1
      }

      const runLength = columnIndex - runStart + 1

      parts.push(
        buildRect(runStart * pixelSize, rowIndex * pixelSize, runLength * pixelSize, pixelSize, pixel)
      )

      columnIndex += 1
    }
  }

  parts.push('</svg>')

  return parts.join('\n')
}
