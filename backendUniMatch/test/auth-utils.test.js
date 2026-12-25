const assert = require('node:assert/strict');
const test = require('node:test');
const {
    createPasswordResetToken,
    csrfTokenMatches,
    getCookieValue,
    hashPasswordResetToken,
    isPasswordResetEmailEnabled,
    isEducationEmailFormat
} = require('../auth-utils');

test('enables password reset email only by explicit opt-in', () => {
    assert.equal(isPasswordResetEmailEnabled(undefined), false);
    assert.equal(isPasswordResetEmailEnabled('false'), false);
    assert.equal(isPasswordResetEmailEnabled('TRUE'), false);
    assert.equal(isPasswordResetEmailEnabled('true'), true);
});

test('accepts only syntactically valid .edu.vn addresses for demo student status', () => {
    assert.equal(isEducationEmailFormat('student@nttu.edu.vn'), true);
    assert.equal(isEducationEmailFormat('  STUDENT@SCHOOL.EDU.VN '), true);
    assert.equal(isEducationEmailFormat('student@example.com'), false);
    assert.equal(isEducationEmailFormat('student@edu.vn.example.com'), false);
    assert.equal(isEducationEmailFormat('invalid email@nttu.edu.vn'), false);
});

test('reads the requested cookie and safely decodes its value', () => {
    assert.equal(getCookieValue('other=value; unimatch_session=abc%2Edef', 'unimatch_session'), 'abc.def');
    assert.equal(getCookieValue('unimatch_session=%E0%A4%A', 'unimatch_session'), '');
    assert.equal(getCookieValue('other=value', 'unimatch_session'), '');
});

test('requires two valid, equal CSRF tokens', () => {
    const token = 'a'.repeat(64);
    assert.equal(csrfTokenMatches(token, token), true);
    assert.equal(csrfTokenMatches(token, 'b'.repeat(64)), false);
    assert.equal(csrfTokenMatches(token, 'short'), false);
});

test('creates a random reset token and stores only its hash with a 20-minute expiry', () => {
    const now = 1_800_000_000_000;
    const first = createPasswordResetToken(now);
    const second = createPasswordResetToken(now);

    assert.match(first.token, /^[a-f0-9]{64}$/);
    assert.match(first.tokenHash, /^[a-f0-9]{64}$/);
    assert.notEqual(first.tokenHash, first.token);
    assert.equal(first.tokenHash, hashPasswordResetToken(first.token));
    assert.equal(first.expiresAt.getTime(), now + 20 * 60 * 1000);
    assert.notEqual(first.token, second.token);
});
