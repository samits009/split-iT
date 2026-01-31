/**
 * AI Service - Use Gemini API for intelligent expense categorization
 * Falls back to pattern matching when API is not available
 */

// Category definitions for matching
const CATEGORY_KEYWORDS = {
    Food: [
        'restaurant', 'cafe', 'coffee', 'pizza', 'burger', 'sushi', 'diner',
        'mcdonalds', 'starbucks', 'subway', 'chipotle', 'wendys', 'taco',
        'bakery', 'deli', 'food', 'grill', 'kitchen', 'bistro', 'eatery',
        'naan', 'pasta', 'noodles', 'cheese', 'masala', 'beverage', 'margherita',
        'pizza', 'veg', 'garlic', 'chilly', 'tikka', 'alfredo', 'schezwan'
    ],
    Transport: [
        'uber', 'lyft', 'taxi', 'gas', 'fuel', 'shell', 'chevron', 'exxon',
        'parking', 'metro', 'transit', 'bus', 'train', 'airline', 'flight',
        'car', 'auto', 'vehicle', 'toll', 'ola', 'rapido', 'petrol', 'diesel'
    ],
    Entertainment: [
        'cinema', 'movie', 'theater', 'theatre', 'netflix', 'spotify', 'game',
        'concert', 'ticket', 'amc', 'regal', 'arcade', 'bowling', 'club',
        'bar', 'pub', 'lounge', 'entertainment', 'pvr', 'inox'
    ],
    Shopping: [
        'amazon', 'walmart', 'target', 'costco', 'mall', 'store', 'shop',
        'clothing', 'fashion', 'nike', 'adidas', 'electronics', 'best buy',
        'apple', 'retail', 'outlet', 'market', 'flipkart', 'myntra', 'reliance',
        'dmart', 'big bazaar'
    ],
    Utilities: [
        'electric', 'water', 'gas', 'internet', 'phone', 'mobile', 'verizon',
        'att', 't-mobile', 'comcast', 'utility', 'bill', 'service', 'insurance',
        'airtel', 'jio', 'vodafone', 'bsnl', 'electricity'
    ]
};

// Common merchant name patterns
const MERCHANT_PATTERNS = [
    /^([A-Z][A-Za-z\s&']+)(?:\n|$)/m,  // Capitalized name at start
    /(?:Thank you for visiting|Welcome to)\s+([A-Za-z\s&']+)/i,
    /(?:Store|Location):\s*([A-Za-z\s&']+)/i
];

/**
 * Categorize expense using AI (with fallback to pattern matching)
 * @param {string} extractedText - OCR extracted text from receipt
 * @returns {Promise<Object>} - Categorized expense data
 */
export const categorizeExpense = async (extractedText) => {
    // Try to use Gemini API if configured
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (apiKey && apiKey !== 'your_api_key_here') {
        try {
            return await categorizeWithGemini(extractedText, apiKey);
        } catch (error) {
            console.warn('Gemini API failed, falling back to pattern matching:', error);
        }
    }

    // Fallback to pattern matching
    return categorizeWithPatterns(extractedText);
};

/**
 * Use Gemini API for categorization
 */
const categorizeWithGemini = async (text, apiKey) => {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Analyze this Indian receipt text and extract the following information in JSON format:
{
  "merchant": "store/restaurant name",
  "amount": "total/grand total amount as a number without currency symbols",
  "date": "date in YYYY-MM-DD format (note: Indian receipts use DD-MM-YYYY format)",
  "category": "one of: Food, Transport, Entertainment, Shopping, Utilities, Other",
  "confidence": "your confidence level from 0 to 1"
}

IMPORTANT RULES:
1. For DATE: Indian receipts use DD-MM-YYYY or DD/MM/YYYY format. Convert it to YYYY-MM-DD.
2. For AMOUNT: Look for "Grand Total", "Total", "Net Amount", or "Bill Amount" - use that value.
3. For MERCHANT: Usually the first line of the receipt is the store name.

Receipt text:
${text}

Respond ONLY with the JSON object, no additional text.`
                    }]
                }],
                generationConfig: {
                    temperature: 0.1,
                    maxOutputTokens: 256
                }
            })
        }
    );

    if (!response.ok) {
        throw new Error('Gemini API request failed');
    }

    const data = await response.json();
    const responseText = data.candidates[0].content.parts[0].text;

    // Parse the JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
    }

    throw new Error('Could not parse Gemini response');
};

/**
 * Extract total amount from receipt text
 * Prioritizes labeled totals over just finding max number
 */
const extractTotalAmount = (text) => {
    // Normalize text for matching
    const normalizedText = text.replace(/\s+/g, ' ');

    // Priority 1: Look for explicit "Grand Total" or "Total" with amount
    const grandTotalPatterns = [
        /grand\s*total[:\s]*[₹$]?\s*([\d,]+(?:\.\d{1,2})?)/i,
        /total\s*amount[:\s]*[₹$]?\s*([\d,]+(?:\.\d{1,2})?)/i,
        /net\s*amount[:\s]*[₹$]?\s*([\d,]+(?:\.\d{1,2})?)/i,
        /bill\s*amount[:\s]*[₹$]?\s*([\d,]+(?:\.\d{1,2})?)/i,
        /^total[:\s]*[₹$]?\s*([\d,]+(?:\.\d{1,2})?)/im,
    ];

    for (const pattern of grandTotalPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            const amount = parseFloat(match[1].replace(/,/g, ''));
            if (amount > 0) {
                console.log('Found labeled total:', amount);
                return amount;
            }
        }
    }

    // Priority 2: Look for amounts on lines containing "total"
    const lines = text.split('\n');
    for (const line of lines) {
        if (/total/i.test(line)) {
            const amountMatch = line.match(/[₹$]?\s*([\d,]+(?:\.\d{1,2})?)\s*$/);
            if (amountMatch) {
                const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
                if (amount > 0) {
                    console.log('Found total on line:', amount);
                    return amount;
                }
            }
        }
    }

    // Priority 3: Fall back to finding largest number (likely the total)
    // Match numbers with optional currency symbol and commas
    const amountMatches = text.match(/[₹$]?\s*\d{1,3}(?:[,\s]?\d{2,3})*(?:\.\d{1,2})?/g) || [];
    const amounts = amountMatches
        .map(a => parseFloat(a.replace(/[₹$,\s]/g, '')))
        .filter(a => !isNaN(a) && a > 0);

    if (amounts.length > 0) {
        const maxAmount = Math.max(...amounts);
        console.log('Using max amount as fallback:', maxAmount);
        return maxAmount;
    }

    return 0;
};

/**
 * Extract date from receipt text
 * Handles Indian DD-MM-YYYY and DD/MM/YYYY formats
 */
const extractDate = (text) => {
    // Pattern 1: Date: or Date prefix
    const datePrefixMatch = text.match(/date[:\s]*(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/i);
    if (datePrefixMatch) {
        return parseIndianDate(datePrefixMatch[1], datePrefixMatch[2], datePrefixMatch[3]);
    }

    // Pattern 2: Standalone date DD-MM-YYYY or DD/MM/YYYY
    const standaloneMatch = text.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
    if (standaloneMatch) {
        return parseIndianDate(standaloneMatch[1], standaloneMatch[2], standaloneMatch[3]);
    }

    // Pattern 3: Short year DD-MM-YY
    const shortYearMatch = text.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2})(?!\d)/);
    if (shortYearMatch) {
        return parseIndianDate(shortYearMatch[1], shortYearMatch[2], shortYearMatch[3]);
    }

    // Default to today
    return new Date().toISOString().split('T')[0];
};

/**
 * Parse date assuming Indian DD-MM-YYYY format
 */
const parseIndianDate = (day, month, year) => {
    // Ensure proper formatting
    const d = day.padStart(2, '0');
    const m = month.padStart(2, '0');
    let y = year;

    // Handle 2-digit year
    if (y.length === 2) {
        const currentYearPrefix = Math.floor(new Date().getFullYear() / 100);
        y = `${currentYearPrefix}${y}`;
    }

    // Validate month (1-12)
    const monthNum = parseInt(m, 10);
    const dayNum = parseInt(d, 10);

    // If day > 12, it's definitely DD-MM format (day cannot be month)
    // If both are <= 12, assume DD-MM (Indian standard)
    if (monthNum >= 1 && monthNum <= 12 && dayNum >= 1 && dayNum <= 31) {
        return `${y}-${m}-${d}`;
    }

    // Fallback - try swapping if current interpretation is invalid
    if (dayNum >= 1 && dayNum <= 12 && monthNum >= 1 && monthNum <= 31) {
        return `${y}-${d}-${m}`;
    }

    // Last resort - return as-is
    return `${y}-${m}-${d}`;
};

/**
 * Fallback pattern-based categorization
 */
const categorizeWithPatterns = (text) => {
    const lowerText = text.toLowerCase();

    // Extract merchant name
    let merchant = 'Unknown Merchant';
    for (const pattern of MERCHANT_PATTERNS) {
        const match = text.match(pattern);
        if (match && match[1]) {
            merchant = match[1].trim();
            break;
        }
    }

    // If no pattern matched, use first line
    if (merchant === 'Unknown Merchant') {
        const firstLine = text.split('\n')[0].trim();
        if (firstLine && firstLine.length < 50) {
            merchant = firstLine;
        }
    }

    // Extract amount using smart detection
    const amount = extractTotalAmount(text);

    // Extract date using Indian format
    const date = extractDate(text);

    // Determine category
    let category = 'Other';
    let maxScore = 0;

    for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        const score = keywords.filter(kw => lowerText.includes(kw)).length;
        if (score > maxScore) {
            maxScore = score;
            category = cat;
        }
    }

    // Calculate confidence based on how much data we found
    let confidence = 0.5;
    if (merchant !== 'Unknown Merchant') confidence += 0.15;
    if (amount > 0) confidence += 0.2;
    if (date !== new Date().toISOString().split('T')[0]) confidence += 0.1;
    if (maxScore > 0) confidence += 0.05;

    console.log('Extracted data:', { merchant, amount, date, category });

    return {
        merchant,
        amount: amount.toFixed(2),
        date,
        category,
        confidence: Math.min(confidence, 0.95)
    };
};

/**
 * Get category suggestions for a given text
 */
export const suggestCategories = (text) => {
    const lowerText = text.toLowerCase();
    const suggestions = [];

    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        const matchedKeywords = keywords.filter(kw => lowerText.includes(kw));
        if (matchedKeywords.length > 0) {
            suggestions.push({
                category,
                matchedKeywords,
                score: matchedKeywords.length
            });
        }
    }

    return suggestions.sort((a, b) => b.score - a.score);
};
