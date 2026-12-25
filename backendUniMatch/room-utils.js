function normalizeRoomPrice(value) {
    if (typeof value !== 'string' || value.length > 32) {
        return { error: 'Giá phòng không hợp lệ.' };
    }

    const price = value.trim();
    const validFormat = /^(?:\d+|\d{1,3}(?:[.,]\d{3})+)(?:\s*(?:đ|₫))?$/i.test(price);
    if (!validFormat) return { error: 'Giá phòng phải là số tiền dương hợp lệ.' };

    const amount = Number(price.replace(/[.,\sđ₫]/gi, ''));
    if (!Number.isSafeInteger(amount) || amount <= 0) {
        return { error: 'Giá phòng phải là số tiền dương hợp lệ.' };
    }

    return { value: `${new Intl.NumberFormat('vi-VN').format(amount)}đ` };
}

function normalizeRoomFields(input, { partial = false } = {}) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        return { error: 'Thông tin phòng không hợp lệ.' };
    }

    const fields = {};
    for (const [field, label, maxLength] of [
        ['title', 'Tiêu đề', 120],
        ['address', 'Địa chỉ', 250]
    ]) {
        if (partial && !Object.prototype.hasOwnProperty.call(input, field)) continue;
        const value = typeof input[field] === 'string' ? input[field].trim() : '';
        if (!value || value.length > maxLength) {
            return { error: `${label} phải có từ 1 đến ${maxLength} ký tự.` };
        }
        fields[field] = value;
    }

    if (!partial || Object.prototype.hasOwnProperty.call(input, 'price')) {
        const price = normalizeRoomPrice(input.price);
        if (price.error) return price;
        fields.price = price.value;
    }

    if (!partial || Object.prototype.hasOwnProperty.call(input, 'area')) {
        const area = input.area === undefined || input.area === '' ? '25 m²' : input.area;
        if (typeof area !== 'string' || area.trim().length > 40) {
            return { error: 'Diện tích không được vượt quá 40 ký tự.' };
        }
        fields.area = area.trim();
    }

    if (!partial || Object.prototype.hasOwnProperty.call(input, 'description')) {
        const description = input.description === undefined ? '' : input.description;
        if (typeof description !== 'string' || description.length > 5000) {
            return { error: 'Mô tả không được vượt quá 5.000 ký tự.' };
        }
        fields.description = description.trim();
    }

    if (!partial || Object.prototype.hasOwnProperty.call(input, 'utilities')) {
        const rawUtilities = input.utilities === undefined || input.utilities === ''
            ? []
            : Array.isArray(input.utilities)
                ? input.utilities
                : typeof input.utilities === 'string'
                    ? input.utilities.split(',')
                    : null;
        if (!rawUtilities || rawUtilities.length > 30) {
            return { error: 'Danh sách tiện ích không hợp lệ.' };
        }
        const utilities = rawUtilities.map(item => typeof item === 'string' ? item.trim() : '');
        if (utilities.some(item => !item || item.length > 80)) {
            return { error: 'Mỗi tiện ích phải có từ 1 đến 80 ký tự.' };
        }
        fields.utilities = utilities;
    }

    return { value: fields };
}

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeRoomSearch(value) {
    if (value === undefined) return { value: '' };
    if (typeof value !== 'string' || value.length > 100) {
        return { error: 'Từ khóa tìm kiếm không hợp lệ hoặc vượt quá 100 ký tự.' };
    }
    return { value: escapeRegex(value.trim()) };
}

module.exports = {
    normalizeRoomFields,
    normalizeRoomPrice,
    normalizeRoomSearch
};
