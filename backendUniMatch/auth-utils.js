const crypto = require('crypto');

const PASSWORD_RESET_TTL_MS = 20 * 60 * 1000;

function isPasswordResetEmailEnabled(value) {
    return value === 'true';
}

function isEducationEmailFormat(email) {
    if (typeof email !== 'string' || email.length > 254) return false;
    const normalizedEmail = email.trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) &&
        /\.edu\.vn$/.test(normalizedEmail);
}

function getCookieValue(cookieHeader, name) {
    if (typeof cookieHeader !== 'string') return '';
    const cookie = cookieHeader.split(';').map((part) => part.trim())
        .find((part) => part.startsWith(`${name}=`));
    if (!cookie) return '';
    try {
        return decodeURIComponent(cookie.slice(name.length + 1));
    } catch {
        return '';
    }
}

function csrfTokenMatches(cookieToken, requestToken) {
    if (typeof cookieToken !== 'string' || typeof requestToken !== 'string' ||
        !/^[a-f0-9]{64}$/.test(cookieToken) || !/^[a-f0-9]{64}$/.test(requestToken)) {
        return false;
    }
    return crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(requestToken));
}

function hashPasswordResetToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

function createPasswordResetToken(now = Date.now()) {
    const token = crypto.randomBytes(32).toString('hex');
    return {
        token,
        tokenHash: hashPasswordResetToken(token),
        expiresAt: new Date(now + PASSWORD_RESET_TTL_MS)
    };
}

module.exports = {
    createPasswordResetToken,
    csrfTokenMatches,
    getCookieValue,
    hashPasswordResetToken,
    isPasswordResetEmailEnabled,
    isEducationEmailFormat
};
