const assert = require('node:assert/strict');
const test = require('node:test');
const {
    parseViewingStart,
    viewingTimesConflict
} = require('../viewing-utils');

test('accepts only ISO viewing times at least 15 minutes ahead and within 30 days', () => {
    const now = new Date('2026-03-07T12:00:00.000Z');
    assert.equal(
        parseViewingStart('2026-03-07T12:16:00.000Z', now).toISOString(),
        '2026-03-07T12:16:00.000Z'
    );
    assert.equal(parseViewingStart('2026-03-07T12:14:00.000Z', now), null);
    assert.equal(parseViewingStart('2026-04-06T12:01:00.000Z', now), null);
    assert.equal(parseViewingStart('not-a-date', now), null);
});

test('treats overlapping one-hour viewings as conflicts but allows adjacent times', () => {
    const first = new Date('2026-03-07T12:00:00.000Z');
    assert.equal(viewingTimesConflict(first, new Date('2026-03-07T12:30:00.000Z')), true);
    assert.equal(viewingTimesConflict(first, new Date('2026-03-07T13:00:00.000Z')), false);
});
