/**
 * Input Validation Utilities
 */

/**
 * Validate email format
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate password strength
 * At least 6 characters
 */
const isValidPassword = (password) => {
    return password && password.length >= 6;
};

/**
 * Validate phone number
 */
const isValidPhone = (phone) => {
    if (!phone) return true; // Optional field
    const phoneRegex = /^\d{7,}$/; // At least 7 digits
    return phoneRegex.test(phone.replace(/\D/g, ''));
};

/**
 * Validate date format (YYYY-MM-DD)
 */
const isValidDate = (dateString) => {
    return /^\d{4}-\d{2}-\d{2}$/.test(dateString) && !isNaN(new Date(dateString));
};

/**
 * Check if date1 is before date2
 */
const isDateBefore = (date1, date2) => {
    return new Date(date1) < new Date(date2);
};

/**
 * Validate price (positive number)
 */
const isValidPrice = (price) => {
    const numPrice = parseFloat(price);
    return !isNaN(numPrice) && numPrice > 0;
};

module.exports = {
    isValidEmail,
    isValidPassword,
    isValidPhone,
    isValidDate,
    isDateBefore,
    isValidPrice
};
