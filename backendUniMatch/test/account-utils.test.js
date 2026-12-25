const assert = require('node:assert/strict');
const test = require('node:test');
const { rolesForAccountType } = require('../account-utils');

test('maps each registration choice to only its allowed account roles', () => {
    assert.deepEqual(rolesForAccountType('student'), ['student']);
    assert.deepEqual(rolesForAccountType('landlord'), ['landlord']);
    assert.deepEqual(rolesForAccountType('both'), ['student', 'landlord']);
    assert.equal(rolesForAccountType('__proto__'), null);
    assert.equal(rolesForAccountType('unknown'), null);
});
