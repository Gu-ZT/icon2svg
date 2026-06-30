"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pixelArtToSvg = pixelArtToSvg;
function escapeXml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}
function buildRect(x, y, size, pixel) {
    const attributes = [`x="${x}"`, `y="${y}"`, `width="${size}"`, `height="${size}"`, `fill="${escapeXml(pixel.fill)}"`];
    if (pixel.opacity !== undefined && pixel.opacity < 1) {
        attributes.push(`fill-opacity="${pixel.opacity}"`);
    }
    return `<rect ${attributes.join(' ')} />`;
}
function validatePixelGrid(grid) {
    var _a, _b;
    if (!Array.isArray(grid) || grid.length === 0) {
        throw new Error('Pixel grid must contain at least one row');
    }
    const width = (_b = (_a = grid[0]) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0;
    if (width === 0) {
        throw new Error('Pixel grid must contain at least one column');
    }
    for (const row of grid) {
        if (!Array.isArray(row)) {
            throw new Error('Pixel grid must be a 2D array');
        }
        if (row.length !== width) {
            throw new Error('All pixel rows must have the same length');
        }
        for (const pixel of row) {
            if (pixel === null) {
                continue;
            }
            if (typeof pixel !== 'object' || pixel === null) {
                throw new Error('Each pixel must be an object with a fill string or null');
            }
            if (typeof pixel.fill !== 'string') {
                throw new Error('Each pixel fill must be a string');
            }
            if (pixel.opacity !== undefined) {
                if (typeof pixel.opacity !== 'number' || pixel.opacity < 0 || pixel.opacity > 1) {
                    throw new Error('Each pixel opacity must be a number between 0 and 1');
                }
            }
        }
    }
}
function pixelArtToSvg(grid, options = {}) {
    var _a;
    validatePixelGrid(grid);
    const pixelSize = (_a = options.pixelSize) !== null && _a !== void 0 ? _a : 10;
    if (pixelSize <= 0) {
        throw new Error('pixelSize must be greater than 0');
    }
    const rows = grid.length;
    const columns = grid[0].length;
    const width = columns * pixelSize;
    const height = rows * pixelSize;
    const parts = [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">`,
    ];
    if (options.backgroundColor) {
        parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${escapeXml(options.backgroundColor)}" />`);
    }
    for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
        for (let columnIndex = 0; columnIndex < columns; columnIndex += 1) {
            const pixel = grid[rowIndex][columnIndex];
            if (pixel === null) {
                continue;
            }
            parts.push(buildRect(columnIndex * pixelSize, rowIndex * pixelSize, pixelSize, pixel));
        }
    }
    parts.push('</svg>');
    return parts.join('\n');
}
