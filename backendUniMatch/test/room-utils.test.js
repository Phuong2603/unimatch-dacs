const assert = require('node:assert/strict');
const test = require('node:test');
const {
    normalizeRoomFields,
    normalizeRoomPrice,
    normalizeRoomSearch
} = require('../room-utils');

test('normalizes positive room prices while rejecting malformed amounts', () => {
    assert.deepEqual(normalizeRoomPrice('3500000'), { value: '3.500.000đ' });
    assert.deepEqual(normalizeRoomPrice('3.500.000đ'), { value: '3.500.000đ' });
    assert.match(normalizeRoomPrice('0').error, /số tiền dương/);
    assert.match(normalizeRoomPrice('-500000').error, /số tiền dương/);
    assert.match(normalizeRoomPrice('3.50.000').error, /số tiền dương/);
});

test('validates required room fields and bounds optional listing content', () => {
    assert.deepEqual(normalizeRoomFields({
        title: 'Phòng gần trường',
        price: '3500000',
        address: 'Quận 4',
        utilities: 'Wifi, Máy lạnh'
    }), {
        value: {
            title: 'Phòng gần trường',
            price: '3.500.000đ',
            address: 'Quận 4',
            area: '25 m²',
            description: '',
            utilities: ['Wifi', 'Máy lạnh']
        }
    });
    assert.match(normalizeRoomFields({
        title: 'x'.repeat(121),
        price: '3500000',
        address: 'Quận 4'
    }).error, /Tiêu đề/);
    assert.match(normalizeRoomFields({
        title: 'Phòng',
        price: '3500000',
        address: 'Quận 4',
        utilities: 'Wifi,,Máy lạnh'
    }).error, /tiện ích/);
});

test('treats search text literally and rejects excessive or non-string queries', () => {
    assert.deepEqual(normalizeRoomSearch('  Q.4 (gần trường)  '), {
        value: 'Q\\.4 \\(gần trường\\)'
    });
    assert.match(normalizeRoomSearch('x'.repeat(101)).error, /100 ký tự/);
    assert.match(normalizeRoomSearch(['Q4']).error, /không hợp lệ/);
});
