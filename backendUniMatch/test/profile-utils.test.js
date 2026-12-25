const assert = require('node:assert/strict');
const test = require('node:test');
const { normalizeProfilePreferences } = require('../profile-utils');

test('normalizes valid profile preferences and permits an empty optional phone', () => {
    assert.deepEqual(normalizeProfilePreferences({
        phone: ' 1234567890 ',
        major: '  Công nghệ thông tin ',
        budget: 'Dưới 1.5 triệu/người',
        location: ' Quận 4 ',
        status: 'Chưa có phòng, tìm bạn thuê chung',
        bio: '  Tìm bạn ở ghép gọn gàng. '
    }), {
        value: {
            phone: '1234567890',
            major: 'Công nghệ thông tin',
            budget: 'Dưới 1.5 triệu/người',
            location: 'Quận 4',
            status: 'Chưa có phòng, tìm bạn thuê chung',
            bio: 'Tìm bạn ở ghép gọn gàng.'
        }
    });

    assert.equal(normalizeProfilePreferences({
        phone: '',
        major: '',
        budget: '',
        location: '',
        status: '',
        bio: ''
    }).value.phone, '');
});

test('rejects invalid phone numbers, select values, and oversized profile text', () => {
    const validProfile = {
        phone: '',
        major: '',
        budget: '',
        location: '',
        status: '',
        bio: ''
    };
    assert.match(normalizeProfilePreferences({ ...validProfile, phone: '123' }).error, /Số điện thoại/);
    assert.equal(normalizeProfilePreferences({ ...validProfile, phone: '1234567890' }).value.phone, '1234567890');
    assert.match(normalizeProfilePreferences({ ...validProfile, budget: 'Bất kỳ' }).error, /ngân sách/);
    assert.match(normalizeProfilePreferences({ ...validProfile, status: 'Không hợp lệ' }).error, /Tình trạng/);
    assert.match(normalizeProfilePreferences({ ...validProfile, bio: 'x'.repeat(2001) }).error, /2.000 ký tự/);
});

test('marks a demo identity as format-verified without returning or storing the entered number', () => {
    assert.deepEqual(normalizeProfilePreferences({
        phone: '',
        major: '',
        budget: '',
        location: '',
        status: '',
        bio: '',
        demoCccd: '1234567890'
    }), {
        value: {
            phone: '',
            major: '',
            budget: '',
            location: '',
            status: '',
            bio: '',
            identityDemoStatus: 'format_verified'
        }
    });
    assert.match(normalizeProfilePreferences({
        phone: '',
        major: '',
        budget: '',
        location: '',
        status: '',
        bio: '',
        demoCccd: '12345'
    }).error, /CCCD demo/);
});
