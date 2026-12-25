const cleanText = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

function cleanPreferences(value) {
    const p = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const maxPrice = Number(p.maxPrice);
    return {
        location: cleanText(p.location, 100),
        maxPrice: Number.isSafeInteger(maxPrice) && maxPrice > 0 && maxPrice <= 100000000 ? maxPrice : null,
        needs: cleanText(p.needs, 400)
    };
}

function roomPrice(value) {
    if (typeof value !== 'string' || !/^(?:\d+|\d{1,3}(?:[.,]\d{3})+)(?:\s*(?:đ|₫))?$/i.test(value.trim())) return null;
    const amount = Number(value.replace(/[.,\sđ₫]/gi, ''));
    return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

function fold(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
}

function findMatchingRooms(rooms, preferences) {
    const p = cleanPreferences(preferences);
    return rooms.filter(room => {
        const price = roomPrice(room.price);
        return (!p.maxPrice || (price !== null && price <= p.maxPrice)) &&
            (!p.location || fold(room.address).includes(fold(p.location)));
    });
}

module.exports = { cleanPreferences, roomPrice, findMatchingRooms };
