// ==========================================
// 1. TẢI NAVBAR VÀ KÍCH HOẠT HỆ THỐNG
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
    //  TỰ ĐỘNG XÓA BỘ NHỚ LỖI CŨ (chứa chữ "Phòng trọ" gây ẩn nhầm phòng Quận 4)
    localStorage.removeItem('unimatch_rented_rooms');

    fetch('navbar.html')
        .then(response => {
            if (!response.ok) throw new Error('Không thể tải Navbar');
            return response.text();
        })
        .then(data => {
            document.getElementById('navbar-placeholder').innerHTML = data;

            // Xử lý Active menu (bôi xanh trang hiện tại)
            const currentPath = window.location.pathname.split('/').pop() || 'dashboard.html';
            const navLinks = document.querySelectorAll('#navbar-placeholder .nav-link');

            navLinks.forEach(link => {
                const linkHref = link.getAttribute('href');
                if (linkHref === currentPath) {
                    link.classList.add('active', 'text-primary');
                } else {
                    link.classList.remove('active', 'text-primary');
                }
            });

            // Xác thực cookie phiên trước khi hiển thị khu vực tài khoản.
            validateStoredSession().then(() => {
                renderNavbarAuth();
                initNotificationSystem();
            });
        })
        .catch(error => console.error('Lỗi nạp Navbar:', error));

});

async function validateStoredSession() {
    if (localStorage.getItem('isLoggedIn') !== 'true') return;

    try {
        const response = await fetch(`${window.UNIMATCH_API_BASE_URL}/api/me`);
        if (response.status === 401) {
            ['isLoggedIn', 'userName', 'userAvatar', 'userId', 'userPhone', 'user', 'userRoles'].forEach((key) => {
                localStorage.removeItem(key);
            });
            window.setUniMatchCsrfToken('');
            return;
        }
        if (!response.ok) throw new Error(`Không thể xác thực phiên đăng nhập (${response.status}).`);

        const data = await response.json();
        if (!data.user || typeof data.user.id !== 'string') {
            throw new Error('Máy chủ trả về thông tin tài khoản không hợp lệ.');
        }
        localStorage.setItem('userName', data.user.name);
        localStorage.setItem('userAvatar', data.user.avatar || data.user.name.substring(0, 2).toUpperCase());
        localStorage.setItem('userId', data.user.id);
        localStorage.setItem('userPhone', data.user.phone || '');
        localStorage.setItem('userRoles', JSON.stringify(data.user.roles || ['student']));
        localStorage.setItem('user', JSON.stringify(data.user));
    } catch (error) {
        console.error('Không thể xác thực phiên đăng nhập:', error);
    }
}

// ==========================================
// 3. QUẢN LÝ TÀI KHOẢN TRÊN NAVBAR
// ==========================================
function renderNavbarAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userName = localStorage.getItem('userName') || 'Sinh viên';
    const userAvatar = localStorage.getItem('userAvatar') || userName.trim().substring(0, 2).toUpperCase();
    const authZone = document.getElementById('auth-zone');

    if (!authZone) return;

    if (isLoggedIn === 'true') {
        authZone.innerHTML = `
        <div class="dropdown">
            <button type="button" id="navbarAccountDropdown" class="btn navbar-account-button d-flex align-items-center gap-2 dropdown-toggle"
                data-bs-toggle="dropdown" aria-expanded="false" aria-label="Mở menu tài khoản" aria-controls="navbar-account-menu">
                <span class="navbar-account-avatar" aria-hidden="true">${escapeHtml(userAvatar)}</span>
                <span class="navbar-account-label">
                    <span class="navbar-account-mobile-label">Tài khoản</span>
                    <span class="navbar-account-desktop-label">${escapeHtml(userName)}</span>
                </span>
            </button>
            <ul id="navbar-account-menu" class="dropdown-menu dropdown-menu-end navbar-account-menu mt-2" aria-labelledby="navbarAccountDropdown">
                <li class="navbar-account-heading">
                    <span class="navbar-account-avatar" aria-hidden="true">${escapeHtml(userAvatar)}</span>
                    <span class="text-truncate">
                        <span class="d-block fw-bold text-dark">${escapeHtml(userName)}</span>
                        <span class="small text-muted">Thành viên UniMatch</span>
                    </span>
                </li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="profile.html"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/></svg>Hồ sơ cá nhân</a></li>
                <li><a class="dropdown-item" href="saved_list.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg>Phòng đã lưu</a></li>
                <li><a class="dropdown-item" href="my_posts.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M6 17l1-4L17 3l4 4-10 10-5 1Z"/><path d="m15 5 4 4"/></svg>Quản lý tin đăng</a></li>
                <li><a class="dropdown-item" href="rentals.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></svg>Thuê & hóa đơn</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><button type="button" class="dropdown-item text-danger fw-semibold" onclick="logout()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></svg>Đăng xuất</button></li>
            </ul>
        </div>`;
    } else {
        authZone.innerHTML = `
        <a href="login.html" class="btn navbar-login-button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/></svg>
            <span>Đăng nhập / Đăng ký</span>
        </a>`;
    }
}

window.logout = async function () {
    try {
        const response = await fetch('https://unimatch-dacs-api.onrender.com/api/logout', { method: 'POST' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Không thể đăng xuất lúc này.');
        localStorage.clear();
        window.setUniMatchCsrfToken('');
        window.location.href = 'dashboard.html';
    } catch (error) {
        alert(error.message);
    }
};

// ==========================================
// 4. HỆ THỐNG THÔNG BÁO REAL-TIME (CHUÔNG SỐNG)
// ==========================================
let globalSocket = null;

function initNotificationSystem() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
        const container = document.getElementById('noti-list-container');
        if (container) {
            container.innerHTML = `
                <div class="text-center py-4 text-muted small">
                    Vui lòng <a href="login.html" class="fw-bold text-primary">đăng nhập</a> để xem thông báo.
                </div>`;
        }
        return;
    }

    // 1. Tải danh sách thông báo từ Backend Database
    loadNotificationsFromAPI();

    // 2. Kết nối Socket để nhận thông báo tức thời
    loadSocketIOLibrary(() => {
        if (!globalSocket) {
            globalSocket = io("https://unimatch-dacs-api.onrender.com", {
                transports: ['websocket', 'polling'],
                withCredentials: true
            });

            // Lắng nghe sự kiện: Có người thả tim phòng / Có thông báo mới
            globalSocket.on('new_notification', (data) => {
                playNotiSound();
                incrementBadgeCount();
                prependNotificationItem(data.noti);
            });

            // Lắng nghe sự kiện: Tin nhắn mới (khi người dùng không ở trang chat)
            globalSocket.on('receive_message', (data) => {
                const currentPath = window.location.pathname.split('/').pop();
                const myName = (localStorage.getItem('userName') || '').trim();
                const receiverName = (data.receiver || '').trim().toLowerCase();

                if (currentPath === 'chat.html') return;

                if (receiverName === myName.toLowerCase()) {
                    playNotiSound();
                    incrementBadgeCount();

                    saveMessageFromBackground(myName, data.sender, data.text, data.time);

                    prependNotificationItem({
                        icon: '',
                        title: `Tin nhắn từ ${data.sender}`,
                        content: data.text,
                        createdAt: new Date(),
                        link: `chat.html?name=${encodeURIComponent(data.sender)}`
                    });
                }
            });

        }
    });
}

function loadNotificationsFromAPI() {
    const container = document.getElementById('noti-list-container');
    const badge = document.getElementById('noti-badge');

    if (!container || !badge) return;

    fetch('https://unimatch-dacs-api.onrender.com/api/notifications', {
        headers: {  }
    })
    .then(res => res.json())
    .then(notis => {
        if (!Array.isArray(notis) || notis.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4 text-muted small">
                    <span class="fs-4 d-block mb-1"></span>
                    Bạn chưa có thông báo mới nào.
                </div>`;
            badge.classList.add('d-none');
            return;
        }

        const unreadCount = notis.filter(n => !n.isRead).length;
        if (unreadCount > 0) {
            badge.innerText = unreadCount > 9 ? '9+' : unreadCount;
            badge.classList.remove('d-none');
        } else {
            badge.classList.add('d-none');
        }

        container.innerHTML = notis.map(n => renderNotificationHtml(n)).join('');
    })
    .catch(() => {
        container.innerHTML = `<div class="text-center py-4 text-muted small">Không thể tải thông báo lúc này.</div>`;
    });
}

function renderNotificationHtml(n) {
    const timeAgo = formatTimeAgo(n.createdAt);
    const unreadClass = n.isRead ? 'bg-white' : 'bg-primary-subtle noti-unread-item';
    const dotHtml = n.isRead ? '' : `<div class="noti-dot bg-primary rounded-circle mt-2 flex-shrink-0" style="width: 8px; height: 8px;"></div>`;
    const requestedLink = typeof n.link === 'string' ? n.link : '';
    const targetLink = /^[a-z0-9_-]+\.html(?:\?[a-z0-9_=&%-]*)?(?:#[a-z0-9_-]+)?$/i.test(requestedLink)
        ? requestedLink
        : 'dashboard.html';

    return `
        <li>
            <a class="dropdown-item py-3 border-bottom text-wrap ${unreadClass}" href="${targetLink}">
                <div class="d-flex align-items-start gap-3">
                    <div class="fs-4 flex-shrink-0">${escapeHtml(n.icon || '')}</div>
                    <div class="flex-grow-1">
                        <h6 class="mb-1 fw-bold text-dark small">${escapeHtml(n.title)}</h6>
                        <p class="mb-1 text-secondary small" style="line-height: 1.4;">${escapeHtml(n.content)}</p>
                        <small class="text-muted" style="font-size: 0.72rem;">${timeAgo}</small>
                    </div>
                    ${dotHtml}
                </div>
            </a>
        </li>
    `;
}

function prependNotificationItem(noti) {
    const container = document.getElementById('noti-list-container');
    if (!container) return;

    if (container.innerText.includes('chưa có thông báo') || container.innerText.includes('Đang tải')) {
        container.innerHTML = '';
    }

    const html = renderNotificationHtml(noti);
    container.insertAdjacentHTML('afterbegin', html);
}

function incrementBadgeCount() {
    const badge = document.getElementById('noti-badge');
    if (!badge) return;
    let count = parseInt(badge.innerText) || 0;
    count += 1;
    badge.innerText = count > 9 ? '9+' : count;
    badge.classList.remove('d-none');
}

window.markAllNotificationsRead = function (event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const badge = document.getElementById('noti-badge');
    const btn = document.getElementById('mark-all-read');

    if (badge) badge.classList.add('d-none');
    document.querySelectorAll('.noti-unread-item').forEach(el => el.classList.remove('bg-primary-subtle'));
    document.querySelectorAll('.noti-dot').forEach(el => el.remove());

    if (btn) {
        btn.innerText = 'Đã đọc tất cả';
        btn.classList.add('text-muted');
        btn.classList.remove('text-primary');
    }

    fetch('https://unimatch-dacs-api.onrender.com/api/notifications/mark-read', {
        method: 'PUT',
        headers: {  }
    }).catch(() => {});
};

// ==========================================
// 5. CÁC HÀM TIỆN ÍCH DÙNG CHUNG
// ==========================================
function loadSocketIOLibrary(callback) {
    if (typeof io !== 'undefined') {
        callback();
    } else {
        const s = document.createElement('script');
        s.src = "https://cdn.socket.io/4.7.2/socket.io.min.js";
        s.onload = callback;
        document.head.appendChild(s);
    }
}

function playNotiSound() {
    try {
        const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
        audio.play().catch(() => {});
    } catch (e) {}
}

function formatTimeAgo(dateString) {
    if (!dateString) return "Vừa xong";
    const diff = Math.floor((new Date() - new Date(dateString)) / 1000);
    if (diff < 60) return "Vừa xong";
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return `${Math.floor(diff / 86400)} ngày trước`;
}

function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function requireLoginToPost(event) {
    if (event) event.preventDefault();
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (!isLoggedIn) {
        if (confirm(" Tính năng này yêu cầu đăng nhập. Bạn có muốn chuyển sang trang Đăng nhập ngay không?")) {
            window.location.href = "login.html";
        }
    } else {
        window.location.href = "post_room.html";
    }
}

function saveMessageFromBackground(myAccountName, senderName, text, time) {
    try {
        const storageKey = `unimatch_chat_${myAccountName.normalize('NFC')}`;
        let history = {};
        const saved = localStorage.getItem(storageKey);
        if (saved) history = JSON.parse(saved);

        const cleanSender = senderName.normalize('NFC').trim();
        if (!history[cleanSender]) history[cleanSender] = [];

        const isDuplicate = history[cleanSender].some(m => m.text === text && m.time === time);
        if (!isDuplicate) {
            history[cleanSender].push({
            sender: 'other',
            text: text,
             time: time,
             type: 'received'
        });
            localStorage.setItem(storageKey, JSON.stringify(history));
            console.log(` [main.js] Đã lưu ngầm tin nhắn từ ${cleanSender} vào lịch sử chat.`);
        }
    } catch (e) {
        console.error("Lỗi lưu tin nhắn chạy ngầm:", e);
    }
}
// Tự động kích hoạt cấu hình PWA cho toàn bộ các trang
(function injectPWAManifest() {
    if (!document.querySelector('link[rel="manifest"]')) {
        const link = document.createElement('link');
        link.rel = 'manifest';
        link.href = 'manifest.json';
        document.head.appendChild(link);
    }
})();