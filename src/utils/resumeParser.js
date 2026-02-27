import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import mammoth from 'mammoth';
import { createWorker } from 'tesseract.js';


 
// Configure PDF.js worker


/**
 * Parse PDF file and extract text
 * @param {File} file - PDF file object
 * @param {Function} onProgress - Progress callback (0-100)
 * @returns {Promise<string>} Extracted text
 */
export async function parsePDF(file, onProgress) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    const totalPages = pdf.numPages;
    
    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
      
      if (onProgress) {
        onProgress(Math.round((i / totalPages) * 100));
      }
    }
    
    return fullText.trim();
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF: ' + error.message);
  }
}

/**
 * Parse DOCX file and extract text
 * @param {File} file - DOCX file object
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<string>} Extracted text
 */
export async function parseDOCX(file, onProgress) {
  try {
    if (onProgress) onProgress(30);
    
    const arrayBuffer = await file.arrayBuffer();
    
    if (onProgress) onProgress(60);
    
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    if (onProgress) onProgress(100);
    
    return result.value.trim();
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to parse DOCX: ' + error.message);
  }
}

/**
 * Parse image file using OCR (Tesseract.js)
 * @param {File} file - Image file object
 * @param {Function} onProgress - Progress callback (0-100)
 * @returns {Promise<string>} Extracted text
 */
export async function parseImage(file, onProgress) {
  try {
    const worker = await createWorker();
    
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    
    const { data } = await worker.recognize(file, {}, {
      logger: (m) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      }
    });
    
    await worker.terminate();
    
    return data.text.trim();
  } catch (error) {
    console.error('OCR parsing error:', error);
    throw new Error('Failed to parse image: ' + error.message);
  }
}

/**
 * Main resume parser - detects file type and uses appropriate parser
 * @param {File} file - Resume file
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<{text: string, metadata: object}>}
 */
export async function parseResume(file, onProgress) {
  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();
  
  let text = '';
  let parserUsed = '';
  
  try {
    // PDF
    if (fileName.endsWith('.pdf') || fileType === 'application/pdf') {
      text = await parsePDF(file, onProgress);
      parserUsed = 'PDF.js';
    }
    // DOCX
    else if (fileName.endsWith('.docx') || fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      text = await parseDOCX(file, onProgress);
      parserUsed = 'Mammoth.js';
    }
    // Images (PNG, JPG, JPEG)
    else if (
      fileName.match(/\.(png|jpg|jpeg)$/) ||
      fileType.match(/^image\/(png|jpeg)$/)
    ) {
      text = await parseImage(file, onProgress);
      parserUsed = 'Tesseract.js OCR';
    }
    else {
      throw new Error('Unsupported file type. Please upload PDF, DOCX, PNG, or JPG.');
    }
    
    if (!text || text.length < 50) {
      throw new Error('Could not extract sufficient text from the file. The file may be corrupted or contain images only.');
    }
    
    return {
      text,
      metadata: {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        parserUsed,
        extractedLength: text.length,
        wordCount: text.split(/\s+/).length
      }
    };
  } catch (error) {
    throw error;
  }
}

/**
 * Validate file before parsing
 * @param {File} file - File to validate
 * @returns {{valid: boolean, error?: string}}
 */
export function validateResumeFile(file) {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedExtensions = ['.pdf', '.docx', '.png', '.jpg', '.jpeg'];
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg'
  ];
  
  if (!file) {
    return { valid: false, error: 'No file selected' };
  }
  
  if (file.size > maxSize) {
    return { valid: false, error: 'File size exceeds 10MB limit' };
  }
  
  const fileName = file.name.toLowerCase();
  const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));
  const hasValidType = allowedTypes.includes(file.type);
  
  if (!hasValidExtension && !hasValidType) {
    return { 
      valid: false, 
      error: 'Invalid file type. Please upload PDF, DOCX, PNG, or JPG.' 
    };
  }
  
  return { valid: true };
}
