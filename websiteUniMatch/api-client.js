(() => {
    const apiBaseUrl = window.UNIMATCH_API_BASE_URL || 'https://unimatch-dacs-api.onrender.com';
    const apiOrigin = new URL(apiBaseUrl).origin;
    const csrfStorageKey = 'unimatch_csrf_token';
    const nativeFetch = window.fetch.bind(window);
    let csrfToken = sessionStorage.getItem(csrfStorageKey) || '';
    let csrfRequest = null;

    window.UNIMATCH_API_BASE_URL = apiBaseUrl;
    localStorage.removeItem('token');

    async function getCsrfToken() {
        if (csrfToken) return csrfToken;
        if (!csrfRequest) {
            csrfRequest = nativeFetch(`${apiBaseUrl}/api/csrf`, {
                method: 'GET',
                credentials: 'include',
                headers: { Accept: 'application/json' }
            }).then(async (response) => {
                if (!response.ok) {
                    throw new Error('Không thể khởi tạo phiên bảo mật. Vui lòng tải lại trang.');
                }
                const data = await response.json();
                if (typeof data.csrfToken !== 'string' || !data.csrfToken) {
                    throw new Error('Máy chủ không trả về mã bảo mật hợp lệ.');
                }
                setCsrfToken(data.csrfToken);
                return csrfToken;
            }).finally(() => {
                csrfRequest = null;
            });
        }
        return csrfRequest;
    }

    function setCsrfToken(token) {
        csrfToken = token;
        if (token) {
            sessionStorage.setItem(csrfStorageKey, token);
        } else {
            sessionStorage.removeItem(csrfStorageKey);
        }
    }

    window.setUniMatchCsrfToken = setCsrfToken;

    window.fetch = async (input, init = {}) => {
        const requestUrl = input instanceof Request ? input.url : String(input);
        let url;
        try {
            url = new URL(requestUrl, window.location.href);
        } catch {
            return nativeFetch(input, init);
        }
        if (url.origin !== apiOrigin) return nativeFetch(input, init);

        const request = input instanceof Request ? input : null;
        const method = (init.method || request?.method || 'GET').toUpperCase();
        const headers = new Headers(init.headers || request?.headers || undefined);
        headers.delete('Authorization');

        if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
            headers.set('X-CSRF-Token', await getCsrfToken());
        }

        return nativeFetch(input, {
            ...init,
            credentials: 'include',
            headers
        });
    };
})();
