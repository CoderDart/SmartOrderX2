const API_URL = 'http://localhost:8000';

const auth = {
    async signup(email, password, fullName) {
        const res = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, full_name: fullName })
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    },

    async login(email, password) {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        if (!res.ok) throw new Error('Login failed');
        const data = await res.json();
        localStorage.setItem('sox_token', data.access_token);
        localStorage.setItem('sox_user', JSON.stringify(data.user));
        return data;
    },

    logout() {
        localStorage.removeItem('sox_token');
        localStorage.removeItem('sox_user');
        window.location.href = 'index.html';
    },

    getToken() {
        return null; // Auth disabled
    },

    getUser() {
        return { email: 'guest@example.com', full_name: 'Guest User' };
    },

    isAuthenticated() {
        return true; // Always authenticated for development
    }
};
