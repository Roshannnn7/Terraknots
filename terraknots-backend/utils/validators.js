const validator = require('validator');

// Validate email
exports.validateEmail = (email) => {
    return typeof email === 'string' && validator.isEmail(email);
};

// Validate phone number (Indian 10-digit mobile starting 6-9)
exports.validatePhone = (phone) => {
    const digits = String(phone || '').replace(/[^\d]/g, '');
    return /^[6-9]\d{9}$/.test(digits);
};

// Validate pincode (Indian 6-digit format)
exports.validatePincode = (pincode) => {
    return /^[1-9][0-9]{5}$/.test(String(pincode || '').trim());
};

// Sanitize input to prevent XSS
exports.sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    return input.trim().replace(/[<>]/g, '');
};

// Validate password strength
exports.validatePassword = (password) => {
    if (!password || password.length < 6) {
        return { valid: false, message: 'Password must be at least 6 characters long' };
    }
    return { valid: true };
};

// Validate product data
exports.validateProduct = (data) => {
    const errors = [];

    if (!data.name || data.name.trim().length === 0) {
        errors.push('Product name is required');
    }

    if (!data.shortDescription || data.shortDescription.trim().length === 0) {
        errors.push('Short description is required');
    }

    if (!data.fullDescription || data.fullDescription.trim().length === 0) {
        errors.push('Full description is required');
    }

    if (!data.category) {
        errors.push('Category is required');
    }

    if (!data.price || data.price <= 0) {
        errors.push('Valid price is required');
    }

    if (!data.images || !Array.isArray(data.images) || data.images.length === 0) {
        errors.push('At least one image is required');
    }

    return {
        valid: errors.length === 0,
        errors,
    };
};

// Validate order data (strictly supports UPI Manual and COD)
exports.validateOrder = (data) => {
    const errors = [];

    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
        errors.push('Order must have at least one item');
    } else {
        for (const item of data.items) {
            if (!item?.product) {
                errors.push('Each order item must specify a product');
                break;
            }
            const qty = Number(item.quantity);
            if (!Number.isInteger(qty) || qty < 1) {
                errors.push('Item quantity must be a whole number of at least 1');
                break;
            }
        }
    }

    if (!data.shippingAddress) {
        errors.push('Shipping address is required');
    } else {
        if (!String(data.shippingAddress.fullName || '').trim()) errors.push('Full name is required');
        if (!String(data.shippingAddress.phone || '').trim()) errors.push('Phone number is required');
        if (!String(data.shippingAddress.addressLine1 || '').trim()) errors.push('Street address is required');
        if (!String(data.shippingAddress.city || '').trim()) errors.push('City is required');
        if (!String(data.shippingAddress.state || '').trim()) errors.push('State is required');
        if (!String(data.shippingAddress.pincode || '').trim()) errors.push('Pincode is required');

        if (data.shippingAddress.pincode && !exports.validatePincode(data.shippingAddress.pincode)) {
            errors.push('Please enter a valid 6-digit pincode');
        }

        if (data.shippingAddress.phone && !exports.validatePhone(data.shippingAddress.phone)) {
            errors.push('Please enter a valid 10-digit Indian mobile number');
        }
    }

    if (!data.paymentMethod || !['upi_manual', 'cod'].includes(data.paymentMethod)) {
        errors.push('Please select a valid payment method (UPI or Cash on Delivery)');
    }

    if (data.paymentMethod === 'upi_manual') {
        const txn = String(data.transactionId || '').trim();
        if (!txn || txn.length < 6) {
            errors.push('Please enter a valid UPI Transaction ID / Reference Number (at least 6 characters)');
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
};

module.exports = exports;
