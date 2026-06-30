import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { PNG } from 'pngjs'
import { pixelArtToSvg, type PixelColor, type PixelGrid } from './pixel-art-to-svg'

function rgbaToHex(red: number, green: number, blue: number): string {
  return `#${red.toString(16).padStart(2, '0')}${green
    .toString(16)
    .padStart(2, '0')}${blue.toString(16).padStart(2, '0')}`
}

function alphaToOpacity(alpha: number): number {
  return Number((alpha / 255).toFixed(3))
}

export function pngToPixelGrid(png: PNG): PixelGrid {
  const grid: PixelGrid = []

  for (let y = 0; y < png.height; y += 1) {
    const row: Array<PixelColor | null> = []

    for (let x = 0; x < png.width; x += 1) {
      const offset = (png.width * y + x) * 4
      const alpha = png.data[offset + 3]

      if (alpha === 0) {
        row.push(null)
        continue
      }

      const pixel: PixelColor = {
        fill: rgbaToHex(png.data[offset], png.data[offset + 1], png.data[offset + 2]),
      }

      if (alpha < 255) {
        pixel.opacity = alphaToOpacity(alpha)
      }

      row.push(pixel)
    }

    grid.push(row)
  }

  return grid
}

export async function convertPngFileToSvg(pngFilePath: string): Promise<string> {
  const fileBuffer = await readFile(pngFilePath)
  const png = PNG.sync.read(fileBuffer)
  const grid = pngToPixelGrid(png)

  return pixelArtToSvg(grid)
}

export async function writeSvgForPngFile(pngFilePath: string, outputDirectory: string): Promise<string> {
  const svg = await convertPngFileToSvg(pngFilePath)
  const svgFilePath = path.join(outputDirectory, `${path.parse(pngFilePath).name}.svg`)

  await writeFile(svgFilePath, svg, 'utf8')

  return svgFilePath
}

export async function convertInputDirectory(
  inputDirectory = path.resolve(process.cwd(), 'input'),
  outputDirectory = path.resolve(process.cwd(), 'output')
): Promise<void> {
  const entries = await readdir(inputDirectory, { withFileTypes: true })
  const pngFiles = entries
    .filter((entry) => entry.isFile() && /\.png$/i.test(entry.name))
    .map((entry) => path.join(inputDirectory, entry.name))

  if (pngFiles.length === 0) {
    console.log(`No PNG files found in ${inputDirectory}`)
    return
  }

  let hasFailures = false

  await mkdir(outputDirectory, { recursive: true })

  for (const pngFilePath of pngFiles) {
    try {
      const svgFilePath = await writeSvgForPngFile(pngFilePath, outputDirectory)
      console.log(`Converted ${path.basename(pngFilePath)} -> ${path.basename(svgFilePath)}`)
    } catch (error) {
      hasFailures = true
      const message = error instanceof Error ? error.message : String(error)
      console.error(`Failed to convert ${path.basename(pngFilePath)}: ${message}`)
    }
  }

  if (hasFailures) {
    process.exitCode = 1
  }
}
