const ALLOWED_INVOICE_ITEM_TYPES = new Set(['rent', 'electricity', 'water', 'service', 'other']);
const MAX_INVOICE_AMOUNT = 1_000_000_000;
const INVOICE_REMINDER_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const SUPPORTED_VIETQR_BANKS = Object.freeze([
    { code: 'ICB', name: 'VietinBank' },
    { code: 'VCB', name: 'Vietcombank' },
    { code: 'BIDV', name: 'BIDV' },
    { code: 'VBA', name: 'Agribank' },
    { code: 'OCB', name: 'OCB' },
    { code: 'MB', name: 'MBBank' },
    { code: 'TCB', name: 'Techcombank' },
    { code: 'ACB', name: 'ACB' },
    { code: 'VPB', name: 'VPBank' },
    { code: 'TPB', name: 'TPBank' },
    { code: 'STB', name: 'Sacombank' },
    { code: 'HDB', name: 'HDBank' },
    { code: 'VCCB', name: 'VietCapitalBank' },
    { code: 'SCB', name: 'SCB' },
    { code: 'VIB', name: 'VIB' },
    { code: 'SHB', name: 'SHB' },
    { code: 'EIB', name: 'Eximbank' },
    { code: 'MSB', name: 'MSB' },
    { code: 'CAKE', name: 'CAKE' },
    { code: 'Ubank', name: 'Ubank' },
    { code: 'TIMO', name: 'Timo' },
    { code: 'SGICB', name: 'SaigonBank' },
    { code: 'BAB', name: 'BacABank' },
    { code: 'PVCB', name: 'PVcomBank' },
    { code: 'PVDB', name: 'PVcomBank Pay' },
    { code: 'momo', name: 'MoMo' },
    { code: 'MBV', name: 'MBV' },
    { code: 'NCB', name: 'NCB' },
    { code: 'SHBVN', name: 'ShinhanBank' },
    { code: 'ABB', name: 'ABBANK' },
    { code: 'VAB', name: 'VietABank' },
    { code: 'NAB', name: 'NamABank' },
    { code: 'PGB', name: 'PGBank' },
    { code: 'VIETBANK', name: 'VietBank' },
    { code: 'BVB', name: 'BaoVietBank' },
    { code: 'SEAB', name: 'SeABank' },
    { code: 'COOPBANK', name: 'COOPBANK' },
    { code: 'LPB', name: 'LPBank' },
    { code: 'KLB', name: 'KienLongBank' },
    { code: 'KBank', name: 'KBank' },
    { code: 'ZALOPAY', name: 'ZaloPay' },
    { code: 'BAOKIM', name: 'BaoKim' },
    { code: 'MVAS', name: 'MVAS' },
    { code: 'VICASSO', name: 'ViCasso' },
    { code: 'IVB', name: 'IndovinaBank' },
    { code: 'CBB', name: 'CBBank' },
    { code: 'CIMB', name: 'CIMB' },
    { code: 'WVN', name: 'Woori' },
    { code: 'KBHN', name: 'KookminHN' },
    { code: 'KBHCM', name: 'KookminHCM' }
]);
const VIETQR_BANKS_BY_NORMALIZED_CODE = new Map(
    SUPPORTED_VIETQR_BANKS.map((bank) => [bank.code.toUpperCase(), bank])
);

function normalizeBankDetails(input) {
    if (!input || typeof input !== 'object') {
        return { error: 'Vui lòng nhập thông tin tài khoản ngân hàng.' };
    }

    const enteredBankCode = typeof input.bankCode === 'string' ? input.bankCode.trim() : '';
    const bank = VIETQR_BANKS_BY_NORMALIZED_CODE.get(enteredBankCode.toUpperCase());
    const accountNumber = typeof input.accountNumber === 'string'
        ? input.accountNumber.replace(/\s+/g, '')
        : '';
    const accountName = typeof input.accountName === 'string'
        ? input.accountName.trim().replace(/\s+/g, ' ').toUpperCase()
        : '';

    if (!bank) {
        return { error: 'Mã ngân hàng không nằm trong danh sách VietQR hỗ trợ. Hãy chọn đúng ngân hàng.' };
    }
    if (!/^\d{6,20}$/.test(accountNumber)) {
        return { error: 'Số tài khoản phải gồm 6 đến 20 chữ số.' };
    }
    if (!/^[\p{L}\p{M} .'-]{2,100}$/u.test(accountName)) {
        return { error: 'Tên chủ tài khoản không hợp lệ.' };
    }

    return { value: { bankCode: bank.code, accountNumber, accountName } };
}

function normalizeInvoiceItems(input) {
    if (!Array.isArray(input) || input.length < 1 || input.length > 10) {
        return { error: 'Hóa đơn cần có từ 1 đến 10 khoản thu.' };
    }

    let rentCount = 0;
    let totalAmount = 0;
    const items = [];
    for (const item of input) {
        if (!item || typeof item !== 'object' ||
            !ALLOWED_INVOICE_ITEM_TYPES.has(item.type) ||
            typeof item.description !== 'string' ||
            !item.description.trim() ||
            item.description.trim().length > 120 ||
            !Number.isSafeInteger(item.amount) ||
            item.amount < 1 ||
            item.amount > MAX_INVOICE_AMOUNT) {
            return { error: 'Một hoặc nhiều khoản thu không hợp lệ.' };
        }
        if (item.type === 'rent') rentCount += 1;
        totalAmount += item.amount;
        if (totalAmount > MAX_INVOICE_AMOUNT) {
            return { error: 'Tổng hóa đơn vượt quá giới hạn cho phép.' };
        }
        items.push({
            type: item.type,
            description: item.description.trim(),
            amount: item.amount
        });
    }

    if (rentCount !== 1) {
        return { error: 'Hóa đơn phải có đúng một khoản tiền thuê phòng.' };
    }
    return { value: { items, totalAmount } };
}

function parseDateOnly(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

function getInvoiceReminderStage(dueDate, now = new Date()) {
    if (!(dueDate instanceof Date) || Number.isNaN(dueDate.getTime()) ||
        !(now instanceof Date) || Number.isNaN(now.getTime())) {
        return null;
    }

    const todayParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: INVOICE_REMINDER_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(now);
    const today = Object.fromEntries(todayParts.map(({ type, value }) => [type, value]));
    const todayStart = Date.UTC(Number(today.year), Number(today.month) - 1, Number(today.day));
    const dueStart = Date.UTC(dueDate.getUTCFullYear(), dueDate.getUTCMonth(), dueDate.getUTCDate());
    const daysUntilDue = Math.round((dueStart - todayStart) / 86_400_000);

    if (daysUntilDue <= 0) return { type: 'due', daysUntilDue };
    if (daysUntilDue <= 3) return { type: 'before_due', daysUntilDue };
    return null;
}

function normalizeInvoiceCancellationReason(value) {
    const reason = typeof value === 'string' ? value.trim() : '';
    if (!reason || reason.length > 200) {
        return { error: 'Lý do hủy hóa đơn phải có từ 1 đến 200 ký tự.' };
    }
    return { value: reason };
}

function createVietQrUrl(bankDetails, amount, reference) {
    const bank = normalizeBankDetails(bankDetails);
    if (bank.error) throw new TypeError(bank.error);
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > MAX_INVOICE_AMOUNT) {
        throw new TypeError('Số tiền thanh toán không hợp lệ.');
    }
    if (typeof reference !== 'string' || !/^UM-[A-Z0-9]{6,12}$/.test(reference)) {
        throw new TypeError('Mã nội dung chuyển khoản không hợp lệ.');
    }

    const url = new URL(
        `https://img.vietqr.io/image/${bank.value.bankCode}-${bank.value.accountNumber}-compact2.png`
    );
    url.searchParams.set('amount', String(amount));
    url.searchParams.set('addInfo', reference);
    url.searchParams.set('accountName', bank.value.accountName);
    return url.toString();
}

function getInvoiceQrDetails(invoice) {
    if (!invoice || !['pending', 'payment_reported'].includes(invoice.status)) {
        return { qrUrl: null, qrError: null };
    }
    try {
        return {
            qrUrl: createVietQrUrl(invoice.bankDetails, invoice.totalAmount, invoice.paymentReference),
            qrError: null
        };
    } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        return { qrUrl: null, qrError: error.message };
    }
}

module.exports = {
    ALLOWED_INVOICE_ITEM_TYPES,
    MAX_INVOICE_AMOUNT,
    SUPPORTED_VIETQR_BANKS,
    createVietQrUrl,
    getInvoiceQrDetails,
    getInvoiceReminderStage,
    normalizeInvoiceCancellationReason,
    normalizeBankDetails,
    normalizeInvoiceItems,
    parseDateOnly
};
