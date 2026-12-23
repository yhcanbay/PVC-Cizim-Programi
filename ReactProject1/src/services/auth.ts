import axios from 'axios';
import { useSyncExternalStore } from 'react';

export interface AuthUser {
    userId: number;
    username: string;
    role: 'SYSTEM_ADMIN' | 'COMPANY_USER';
    mustChangePassword: boolean;
}
interface Issued extends AuthUser { accessToken: string; expiresAt: string }
interface AuthState { status: 'loading' | 'anonymous' | 'authenticated'; user: AuthUser | null }
const http = axios.create({ baseURL: '/api', withCredentials: true });
let state: AuthState = { status: 'loading', user: null };
let issued: Issued | null = null;
let renewal: Promise<void> | null = null;
let startup: Promise<void> | null = null;
let generation = 0;
const listeners = new Set<() => void>();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('pvc-auth') : null;

// Remove credentials left by the previous version. Theme and drawing preferences are retained.
for (const key of ['accessToken', 'refreshToken', 'username', 'user']) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
}
function notify() { listeners.forEach(listener => listener()); }
function accept(value: Issued, broadcast = true) {
    const switchedAccount = state.user !== null && state.user.userId !== value.userId;
    issued = value;
    state = { status: 'authenticated', user: { userId: value.userId, username: value.username, role: value.role, mustChangePassword: value.mustChangePassword } };
    notify();
    if (broadcast) channel?.postMessage({ type: 'session', value });
    if (switchedAccount) window.location.replace('/');
}
function clear(broadcast = true) {
    generation++;
    issued = null;
    state = { status: 'anonymous', user: null };
    notify();
    if (broadcast) channel?.postMessage({ type: 'logout' });
}
function fresh() { return issued !== null && Date.parse(issued.expiresAt) > Date.now() + 5000; }
if (channel) channel.onmessage = event => {
    if (event.data?.type === 'logout') clear(false);
    if (event.data?.type === 'session' && event.data.value?.accessToken) accept(event.data.value as Issued, false);
    if (event.data?.type === 'request-session' && fresh()) channel.postMessage({ type: 'session', value: issued });
};
async function locked<T>(action: () => Promise<T>): Promise<T> {
    if (navigator.locks) return navigator.locks.request('pvc-auth-refresh', action);
    // Without cross-tab locking, fail closed rather than rotating the same cookie concurrently.
    throw new Error('Bu tarayıcı güvenli çoklu sekme oturumunu desteklemiyor. Güncel bir tarayıcı kullanın.');
}
let csrfRequest: Promise<{ 'X-XSRF-TOKEN': string }> | null = null;
/** Requests sent at the same time share one token; asking twice could replace the cookie the first one needs. */
export function csrfHeaders() {
    csrfRequest ??= http.get<{ token: string }>('/auth/csrf')
        .then(response => ({ 'X-XSRF-TOKEN': response.data.token }))
        .finally(() => { csrfRequest = null; });
    return csrfRequest;
}
export function accessToken() { return issued?.accessToken; }
export function useAuth() {
    return useSyncExternalStore(callback => { listeners.add(callback); return () => { listeners.delete(callback); }; }, () => state);
}
export async function renewSession() {
    if (renewal) return renewal;
    const revision = generation;
    renewal = locked(async () => {
        if (fresh()) return;
        const headers = await csrfHeaders();
        const response = await http.post<Issued>('/refresh', null, { headers });
        if (generation === revision) accept(response.data);
    }).catch(error => { clear(); throw error; }).finally(() => { renewal = null; });
    return renewal;
}
export function rejectAccessToken(token?: string) {
    // Another request may already have refreshed while this response was in flight.
    if (issued && (!token || issued.accessToken === token)) issued = { ...issued, expiresAt: new Date(0).toISOString() };
}
export const AuthStore = {
    bootstrap() {
        startup ??= (async () => {
            channel?.postMessage({ type: 'request-session' });
            await new Promise(resolve => setTimeout(resolve, 60));
            if (fresh()) return;
            try { await renewSession(); } catch { /* Anonymous startup is expected without a refresh cookie. */ }
        })();
        return startup;
    },
    async login(username: string, password: string) {
        return locked(async () => {
            const headers = await csrfHeaders();
            const response = await http.post<Issued>('/authenticate', { username, password }, { headers });
            generation++;
            accept(response.data);
            return response.data;
        });
    },
    async logout() {
        await locked(async () => {
            const token = accessToken();
            await http.post('/logout', null, { headers: { ...await csrfHeaders(), ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
            clear();
        });
    },
    async changePassword(currentPassword: string, newPassword: string) {
        await http.put('/auth/password', { currentPassword, newPassword }, { headers: { ...await csrfHeaders(), Authorization: `Bearer ${accessToken()}` } });
        clear();
    },
    requirePasswordChange() {
        if (state.user) { state = { ...state, user: { ...state.user, mustChangePassword: true } }; notify(); }
    },
};
