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
exports.extractTextFromPDF = exports.extractTextFromImage = void 0;
// @ts-ignore
const tesseract_js_1 = __importDefault(require("tesseract.js"));
const pdfParse = require("pdf-parse");
const fs_1 = __importDefault(require("fs"));
const extractTextFromImage = (imagePath) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data: { text } } = yield tesseract_js_1.default.recognize(imagePath, "eng");
        return text;
    }
    catch (error) {
        console.error("OCR Error:", error);
        throw new Error("Failed to extract text from image");
    }
});
exports.extractTextFromImage = extractTextFromImage;
const extractTextFromPDF = (pdfPath) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const dataBuffer = fs_1.default.readFileSync(pdfPath);
        const data = yield pdfParse(dataBuffer);
        return data.text;
    }
    catch (error) {
        console.error("PDF Parse Error:", error);
        throw new Error("Failed to extract text from PDF");
    }
});
exports.extractTextFromPDF = extractTextFromPDF;
