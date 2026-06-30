"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pngToPixelGrid = pngToPixelGrid;
exports.convertPngFileToSvg = convertPngFileToSvg;
exports.writeSvgForPngFile = writeSvgForPngFile;
exports.convertInputDirectory = convertInputDirectory;
const promises_1 = require("node:fs/promises");
const node_path_1 = __importDefault(require("node:path"));
const pngjs_1 = require("pngjs");
const pixel_art_to_svg_1 = require("./pixel-art-to-svg");
function rgbaToHex(red, green, blue) {
    return `#${red.toString(16).padStart(2, '0')}${green
        .toString(16)
        .padStart(2, '0')}${blue.toString(16).padStart(2, '0')}`;
}
function alphaToOpacity(alpha) {
    return Number((alpha / 255).toFixed(3));
}
function pngToPixelGrid(png) {
    const grid = [];
    for (let y = 0; y < png.height; y += 1) {
        const row = [];
        for (let x = 0; x < png.width; x += 1) {
            const offset = (png.width * y + x) * 4;
            const alpha = png.data[offset + 3];
            if (alpha === 0) {
                row.push(null);
                continue;
            }
            const pixel = {
                fill: rgbaToHex(png.data[offset], png.data[offset + 1], png.data[offset + 2]),
            };
            if (alpha < 255) {
                pixel.opacity = alphaToOpacity(alpha);
            }
            row.push(pixel);
        }
        grid.push(row);
    }
    return grid;
}
function convertPngFileToSvg(pngFilePath) {
    return __awaiter(this, void 0, void 0, function* () {
        const fileBuffer = yield (0, promises_1.readFile)(pngFilePath);
        const png = pngjs_1.PNG.sync.read(fileBuffer);
        const grid = pngToPixelGrid(png);
        return (0, pixel_art_to_svg_1.pixelArtToSvg)(grid);
    });
}
function writeSvgForPngFile(pngFilePath, outputDirectory) {
    return __awaiter(this, void 0, void 0, function* () {
        const svg = yield convertPngFileToSvg(pngFilePath);
        const svgFilePath = node_path_1.default.join(outputDirectory, `${node_path_1.default.parse(pngFilePath).name}.svg`);
        yield (0, promises_1.writeFile)(svgFilePath, svg, 'utf8');
        return svgFilePath;
    });
}
function convertInputDirectory() {
    return __awaiter(this, arguments, void 0, function* (inputDirectory = node_path_1.default.resolve(process.cwd(), 'input'), outputDirectory = node_path_1.default.resolve(process.cwd(), 'output')) {
        const entries = yield (0, promises_1.readdir)(inputDirectory, { withFileTypes: true });
        const pngFiles = entries
            .filter((entry) => entry.isFile() && /\.png$/i.test(entry.name))
            .map((entry) => node_path_1.default.join(inputDirectory, entry.name));
        if (pngFiles.length === 0) {
            console.log(`No PNG files found in ${inputDirectory}`);
            return;
        }
        let hasFailures = false;
        yield (0, promises_1.mkdir)(outputDirectory, { recursive: true });
        for (const pngFilePath of pngFiles) {
            try {
                const svgFilePath = yield writeSvgForPngFile(pngFilePath, outputDirectory);
                console.log(`Converted ${node_path_1.default.basename(pngFilePath)} -> ${node_path_1.default.basename(svgFilePath)}`);
            }
            catch (error) {
                hasFailures = true;
                const message = error instanceof Error ? error.message : String(error);
                console.error(`Failed to convert ${node_path_1.default.basename(pngFilePath)}: ${message}`);
            }
        }
        if (hasFailures) {
            process.exitCode = 1;
        }
    });
}
