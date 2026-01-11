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
exports.analyzeReport = void 0;
const ollama_1 = __importDefault(require("ollama"));
const fs_1 = __importDefault(require("fs"));
const ocrService_1 = require("../services/ocrService");
const analyzeReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file) {
            res.status(400).json({ message: "No file uploaded" });
            return;
        }
        const { path: filePath, mimetype } = req.file;
        let extractedText = "";
        if (mimetype.startsWith("image/")) {
            extractedText = yield (0, ocrService_1.extractTextFromImage)(filePath);
        }
        else if (mimetype === "application/pdf") {
            extractedText = yield (0, ocrService_1.extractTextFromPDF)(filePath);
        }
        else {
            res.status(400).json({ message: "Unsupported file type" });
            // Cleanup
            fs_1.default.unlinkSync(filePath);
            return;
        }
        // Clean up uploaded file after extraction
        fs_1.default.unlinkSync(filePath);
        if (!extractedText.trim()) {
            res.status(400).json({ message: "Could not extract text from the document" });
            return;
        }
        const prompt = `
      You are a helpful medical assistant. 
      Analyze the following medical report or symptoms text.
      1. Explain it in extremely simple, easy-to-understand language for a non-educated person. Avoid complex jargon.
      2. Suggest which specialist doctor they should consult.

      Medical Text:
      "${extractedText}"

      Format your response as a JSON object with two keys:
      - "explanation": "The simple explanation..."
      - "specialist": "Cardiologist" (or typically relevant specialist)
    `;
        const response = yield ollama_1.default.chat({
            model: "llama3.2",
            messages: [{ role: "user", content: prompt }],
            format: "json",
        });
        const aiResponse = JSON.parse(response.message.content);
        res.json(aiResponse);
    }
    catch (error) {
        console.error("AI Analysis Error:", error);
        res.status(500).json({ message: "Failed to analyze report", error: error.message });
    }
});
exports.analyzeReport = analyzeReport;
