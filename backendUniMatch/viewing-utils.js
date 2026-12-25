const VIEWING_MINIMUM_NOTICE_MS = 15 * 60 * 1000;
const VIEWING_MAXIMUM_ADVANCE_MS = 30 * 24 * 60 * 60 * 1000;
const VIEWING_DURATION_MS = 60 * 60 * 1000;

function parseViewingStart(value, now = new Date()) {
    if (typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
        return null;
    }

    const start = new Date(value);
    if (Number.isNaN(start.getTime()) || start.toISOString() !== value ||
        !(now instanceof Date) || Number.isNaN(now.getTime())) {
        return null;
    }

    const startTime = start.getTime();
    const nowTime = now.getTime();
    if (startTime < nowTime + VIEWING_MINIMUM_NOTICE_MS ||
        startTime > nowTime + VIEWING_MAXIMUM_ADVANCE_MS) {
        return null;
    }
    return start;
}

function viewingTimesConflict(first, second) {
    if (!(first instanceof Date) || Number.isNaN(first.getTime()) ||
        !(second instanceof Date) || Number.isNaN(second.getTime())) {
        return false;
    }
    return first.getTime() < second.getTime() + VIEWING_DURATION_MS &&
        second.getTime() < first.getTime() + VIEWING_DURATION_MS;
}

module.exports = {
    VIEWING_DURATION_MS,
    parseViewingStart,
    viewingTimesConflict
};
