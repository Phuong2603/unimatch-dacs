const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanPreferences, roomPrice, findMatchingRooms } = require('../ai-room-utils');

test('filters by location and budget without interpreting unknown prices as free', () => {
    const rooms = [
        { address: 'Quận 7, TP HCM', price: '2.800.000đ' },
        { address: 'Quận 7, TP HCM', price: '3.500.000đ' },
        { address: 'Quận 7, TP HCM', price: 'liên hệ' },
        { address: 'Quận 4, TP HCM', price: '2.000.000đ' }
    ];
    assert.deepEqual(findMatchingRooms(rooms, { location: 'quan 7', maxPrice: 3000000 }), [rooms[0]]);
    assert.equal(roomPrice('liên hệ'), null);
});

test('sanitizes preferences and preserves explicitly cleared values', () => {
    assert.deepEqual(cleanPreferences({ location: '', maxPrice: null, needs: 'nuôi mèo' }),
        { location: '', maxPrice: null, needs: 'nuôi mèo' });
    assert.equal(cleanPreferences({ maxPrice: -10 }).maxPrice, null);
});
