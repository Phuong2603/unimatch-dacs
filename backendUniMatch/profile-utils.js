const ALLOWED_BUDGETS = new Set([
    '',
    'Dưới 1.5 triệu/người',
    '1.5tr - 2.5 triệu/tháng',
    '2.5tr - 3.5 triệu/tháng',
    'Trên 3.5 triệu/tháng'
]);

const ALLOWED_STATUSES = new Set([
    '',
    'Chưa có phòng, tìm bạn thuê chung',
    'Đã có phòng sẵn, tìm bạn vào ở ghép',
    'Chỉ tìm phòng trọ ở một mình',
    'Đã ổn định chỗ ở'
]);

function normalizeProfilePreferences(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        return { error: 'Thông tin hồ sơ không hợp lệ.' };
    }

    const phone = typeof input.phone === 'string' ? input.phone.trim() : null;
    const major = typeof input.major === 'string' ? input.major.trim() : null;
    const budget = typeof input.budget === 'string' ? input.budget : null;
    const location = typeof input.location === 'string' ? input.location.trim() : null;
    const status = typeof input.status === 'string' ? input.status : null;
    const bio = typeof input.bio === 'string' ? input.bio.trim() : null;

    if (phone === null || (phone && !/^\d{10}$/.test(phone))) {
        return { error: 'Số điện thoại phải để trống hoặc gồm đúng 10 chữ số.' };
    }
    if (major === null || major.length > 120) {
        return { error: 'Ngành học không được vượt quá 120 ký tự.' };
    }
    if (budget === null || !ALLOWED_BUDGETS.has(budget)) {
        return { error: 'Mức ngân sách không hợp lệ.' };
    }
    if (location === null || location.length > 120) {
        return { error: 'Khu vực ưu tiên không được vượt quá 120 ký tự.' };
    }
    if (status === null || !ALLOWED_STATUSES.has(status)) {
        return { error: 'Tình trạng hiện tại không hợp lệ.' };
    }
    if (bio === null || bio.length > 2000) {
        return { error: 'Giới thiệu không được vượt quá 2.000 ký tự.' };
    }

    const value = { phone, major, budget, location, status, bio };
    if (Object.prototype.hasOwnProperty.call(input, 'demoCccd')) {
        if (typeof input.demoCccd !== 'string') {
            return { error: 'CCCD demo phải gồm đúng 10 chữ số.' };
        }
        const demoCccd = input.demoCccd.trim();
        if (demoCccd && !/^\d{10}$/.test(demoCccd)) {
            return { error: 'CCCD demo phải gồm đúng 10 chữ số.' };
        }
        if (demoCccd) value.identityDemoStatus = 'format_verified';
    }

    return { value };
}

module.exports = { normalizeProfilePreferences };
