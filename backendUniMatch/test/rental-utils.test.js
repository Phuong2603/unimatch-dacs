const assert = require('node:assert/strict');
const test = require('node:test');
const {
    createVietQrUrl,
    getInvoiceQrDetails,
    getInvoiceReminderStage,
    normalizeInvoiceCancellationReason,
    normalizeBankDetails,
    normalizeInvoiceItems,
    parseDateOnly
} = require('../rental-utils');

test('schedules invoice reminders within three days and on or after the due date', () => {
    const now = new Date('2026-03-07T12:00:00.000Z');
    assert.deepEqual(getInvoiceReminderStage(new Date('2026-03-10T00:00:00.000Z'), now), {
        type: 'before_due',
        daysUntilDue: 3
    });
    assert.deepEqual(getInvoiceReminderStage(new Date('2026-03-07T00:00:00.000Z'), now), {
        type: 'due',
        daysUntilDue: 0
    });
    assert.deepEqual(
        getInvoiceReminderStage(new Date('2026-03-08T00:00:00.000Z'), new Date('2026-03-07T20:00:00.000Z')),
        { type: 'due', daysUntilDue: 0 }
    );
    assert.equal(getInvoiceReminderStage(new Date('2026-03-06T00:00:00.000Z'), now).type, 'due');
    assert.equal(getInvoiceReminderStage(new Date('2026-03-11T00:00:00.000Z'), now), null);
});

test('normalizes bank account details and rejects malformed account numbers', () => {
    assert.deepEqual(normalizeBankDetails({
        bankCode: 'vcb',
        accountNumber: ' 0012 3456 ',
        accountName: '  Nguyễn   Văn A '
    }), {
        value: {
            bankCode: 'VCB',
            accountNumber: '00123456',
            accountName: 'NGUYỄN VĂN A'
        }
    });
    assert.match(normalizeBankDetails({
        bankCode: 'VCB',
        accountNumber: '123-456',
        accountName: 'NGUYEN VAN A'
    }).error, /Số tài khoản/);
    assert.match(normalizeBankDetails({
        bankCode: 'FCIFG',
        accountNumber: '00123456',
        accountName: 'NGUYEN VAN A'
    }).error, /VietQR hỗ trợ/);
    assert.equal(normalizeBankDetails({
        bankCode: 'ubank',
        accountNumber: '00123456',
        accountName: 'NGUYEN VAN A'
    }).value.bankCode, 'Ubank');
});

test('requires exactly one rent item and calculates invoice totals safely', () => {
    assert.deepEqual(normalizeInvoiceItems([
        { type: 'rent', description: 'Tiền phòng tháng 11', amount: 3500000 },
        { type: 'electricity', description: 'Điện 100 kWh', amount: 350000 }
    ]), {
        value: {
            items: [
                { type: 'rent', description: 'Tiền phòng tháng 11', amount: 3500000 },
                { type: 'electricity', description: 'Điện 100 kWh', amount: 350000 }
            ],
            totalAmount: 3850000
        }
    });
    assert.match(normalizeInvoiceItems([
        { type: 'water', description: 'Nước', amount: 100000 }
    ]).error, /đúng một khoản tiền thuê/);
    assert.match(normalizeInvoiceItems([
        { type: 'rent', description: 'Tiền phòng', amount: 100 },
        { type: 'rent', description: 'Tiền phòng lần 2', amount: 100 }
    ]).error, /đúng một khoản tiền thuê/);
    assert.match(normalizeInvoiceItems([
        { type: 'rent', description: 'Tiền phòng', amount: Number.MAX_SAFE_INTEGER }
    ]).error, /không hợp lệ/);
});

test('builds a VietQR URL with encoded payment reference and never accepts arbitrary references', () => {
    const url = new URL(createVietQrUrl({
        bankCode: 'VCB',
        accountNumber: '0012345678',
        accountName: 'NGUYEN VAN A'
    }, 3500000, 'UM-A1B2C3D4'));
    assert.equal(url.hostname, 'img.vietqr.io');
    assert.equal(url.searchParams.get('amount'), '3500000');
    assert.equal(url.searchParams.get('addInfo'), 'UM-A1B2C3D4');
    assert.equal(url.searchParams.get('accountName'), 'NGUYEN VAN A');
    assert.throws(() => createVietQrUrl({
        bankCode: 'VCB',
        accountNumber: '0012345678',
        accountName: 'NGUYEN VAN A'
    }, 3500000, 'some user controlled data'), /Mã nội dung/);
});

test('keeps invoices available when a legacy bank code cannot generate a QR', () => {
    assert.deepEqual(getInvoiceQrDetails({
        status: 'pending',
        bankDetails: {
            bankCode: 'FCIFG',
            accountNumber: '00123456',
            accountName: 'NGUYEN VAN A'
        },
        totalAmount: 3500000,
        paymentReference: 'UM-A1B2C3D4'
    }), {
        qrUrl: null,
        qrError: 'Mã ngân hàng không nằm trong danh sách VietQR hỗ trợ. Hãy chọn đúng ngân hàng.'
    });
    assert.deepEqual(getInvoiceQrDetails({ status: 'paid' }), {
        qrUrl: null,
        qrError: null
    });
});

test('accepts real calendar dates and rejects rolled-over invalid dates', () => {
    assert.equal(parseDateOnly('2026-11-21').toISOString(), '2026-11-21T00:00:00.000Z');
    assert.equal(parseDateOnly('2026-02-29'), null);
    assert.equal(parseDateOnly('2026-13-01'), null);
});

test('requires a concise reason when cancelling an invoice', () => {
    assert.deepEqual(normalizeInvoiceCancellationReason('  Sai số điện  '), { value: 'Sai số điện' });
    assert.match(normalizeInvoiceCancellationReason('   ').error, /1 đến 200 ký tự/);
    assert.match(normalizeInvoiceCancellationReason('x'.repeat(201)).error, /1 đến 200 ký tự/);
});
