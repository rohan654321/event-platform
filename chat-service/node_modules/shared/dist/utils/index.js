"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.delay = exports.formatCurrency = exports.generateSlug = exports.validateDto = exports.ApiError = void 0;
class ApiError extends Error {
    constructor(statusCode, message, code) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = 'ApiError';
    }
}
exports.ApiError = ApiError;
const validateDto = async (dto, data) => {
    const instance = Object.assign(new dto(), data);
    // In a real implementation, you'd use class-validator here
    return true;
};
exports.validateDto = validateDto;
const generateSlug = (text) => {
    return text
        .toLowerCase()
        .replace(/[^\w ]+/g, '')
        .replace(/ +/g, '-');
};
exports.generateSlug = generateSlug;
const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
    }).format(amount);
};
exports.formatCurrency = formatCurrency;
const delay = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};
exports.delay = delay;
