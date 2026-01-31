import Tesseract from 'tesseract.js';

/**
 * OCR Service - Extract text from receipt images using Tesseract.js
 */

/**
 * Extract text from an image file
 * @param {File|Blob} imageFile - The image file to process
 * @returns {Promise<string>} - Extracted text from the image
 */
export const extractTextFromImage = async (imageFile) => {
    try {
        // Create a URL for the image
        const imageUrl = URL.createObjectURL(imageFile);

        // Perform OCR using Tesseract.js
        const result = await Tesseract.recognize(
            imageUrl,
            'eng', // English language
            {
                logger: (m) => {
                    // Log progress for debugging
                    if (m.status === 'recognizing text') {
                        console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
                    }
                }
            }
        );

        // Clean up the URL
        URL.revokeObjectURL(imageUrl);

        // Return the extracted text
        return result.data.text;
    } catch (error) {
        console.error('OCR Error:', error);
        throw new Error('Failed to extract text from image');
    }
};

/**
 * Preprocess image for better OCR results
 * This is a placeholder for advanced preprocessing
 */
export const preprocessImage = async (imageFile) => {
    // In a production app, you might use canvas to:
    // - Convert to grayscale
    // - Increase contrast
    // - Remove noise
    // - Deskew the image

    // For now, return the original file
    return imageFile;
};

/**
 * Extract specific patterns from OCR text
 */
export const extractPatterns = (text) => {
    const patterns = {
        // Match currency amounts (e.g., $12.34, 12.34, $1,234.56)
        amounts: text.match(/\$?\d{1,3}(?:,\d{3})*(?:\.\d{2})?/g) || [],

        // Match dates (various formats)
        dates: text.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/g) || [],

        // Match potential merchant names (capitalized words at start of lines)
        potentialMerchants: text.match(/^[A-Z][A-Za-z\s&']+/gm) || []
    };

    return patterns;
};
