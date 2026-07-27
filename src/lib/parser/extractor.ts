// @ts-ignore
import pdf from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';

export async function extractTextFromBuffer(buffer: Buffer, mimeType: string): Promise<string> {
  let extractedText = '';

  if (mimeType === 'application/pdf' || mimeType === 'pdf') {
    try {
      const pdfParser = typeof pdf === 'function' ? pdf : (pdf as any).default;
      if (typeof pdfParser !== 'function') {
        throw new Error('PDF parser library could not be loaded as a function.');
      }
      const data = await pdfParser(buffer);
      extractedText = data.text || '';
    } catch (e: any) {
      throw new Error(`PDF parser error: ${e.message}`);
    }
  } else if (

    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'docx'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    extractedText = result.value || '';
  } else {
    // If it's a plain text file (useful for mock testing)
    extractedText = buffer.toString('utf-8');
  }

  // Trim and check text content length
  const trimmed = extractedText.trim();
  if (trimmed.length < 200) {
    throw new Error('NEEDS_OCR');
  }

  return trimmed;
}
