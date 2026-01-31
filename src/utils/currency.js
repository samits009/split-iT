/**
 * Currency Utility for Split-iT
 * Provides consistent INR formatting across the application
 */

export const CURRENCY_SYMBOL = '₹';
export const CURRENCY_CODE = 'INR';

/**
 * Format a number as Indian Rupees
 * Uses the Indian numbering system (lakhs, crores)
 * @param {number} amount - The amount to format
 * @param {boolean} showDecimals - Whether to show decimal places (default: true)
 * @returns {string} Formatted currency string
 */
export const formatINR = (amount, showDecimals = true) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(num)) return `${CURRENCY_SYMBOL}0`;

    const options = {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: showDecimals ? 2 : 0,
        maximumFractionDigits: showDecimals ? 2 : 0,
    };

    return num.toLocaleString('en-IN', options);
};

/**
 * Format a number as INR without the symbol
 * @param {number} amount - The amount to format
 * @returns {string} Formatted number string
 */
export const formatNumber = (amount) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(num)) return '0';

    return num.toLocaleString('en-IN');
};

/**
 * Parse an INR formatted string to a number
 * @param {string} value - The formatted string (e.g., "₹1,23,456.78")
 * @returns {number} The numeric value
 */
export const parseINR = (value) => {
    if (typeof value === 'number') return value;
    return parseFloat(value.replace(/[₹,\s]/g, '')) || 0;
};
