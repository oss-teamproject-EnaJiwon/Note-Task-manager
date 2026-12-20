// src/services/googleCalendar.js
// Google Identity Services(토큰 방식) + Calendar REST API (서버 없이 브라우저에서 직접 호출)

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCOPE = "https://www.googleapis.com/auth/calendar.events";
const BASE = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

let accessToken = null; // 메모리에만 저장 (새로고침하면 다시 연결해야 함)

export const isConnected = () => !!accessToken;

// 구글 로그인(권한 동의) -> accessToken 받기. 반드시 버튼 클릭 같은 사용자 동작에서 호출하세요.
export function connectGoogle() {
    return new Promise((resolve, reject) => {
        if (!CLIENT_ID) {
            return reject(new Error("VITE_GOOGLE_CLIENT_ID is missing"));
        }
        if (!window.google?.accounts?.oauth2) {
            return reject(new Error("Google script not loaded"));
        }

        const tokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: SCOPE,
            callback: (res) => {
                if (res.error) return reject(res);
                accessToken = res.access_token;
                resolve(accessToken);
            },
            error_callback: (err) => reject(err),
        });

        tokenClient.requestAccessToken({ prompt: accessToken ? "" : "consent" });
    });
}

async function calendarFetch(path, options = {}) {
    if (!accessToken) throw new Error("NOT_CONNECTED");

    const res = await fetch(`${BASE}${path}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
    });

    if (res.status === 204) return null;

    if (!res.ok) {
        const err = new Error(`Calendar API ${res.status}`);
        err.status = res.status; // 401: 토큰 만료, 404/410: 이벤트가 이미 삭제됨
        throw err;
    }
    return res.json();
}

// 할 일 -> 종일(all-day) 이벤트. 종일 이벤트의 end.date는 '마감일 다음 날'이어야 합니다.
function toEvent(todo) {
    const next = new Date(todo.dueDate);
    next.setDate(next.getDate() + 1);

    return {
        summary: todo.isCompleted ? `✅ ${todo.title}` : todo.title,
        description: todo.content || "",
        start: { date: todo.dueDate },
        end: { date: next.toISOString().slice(0, 10) },
    };
}

export const createEvent = (todo) =>
    calendarFetch("", { method: "POST", body: JSON.stringify(toEvent(todo)) });

export const updateEvent = (todo) =>
    calendarFetch(`/${todo.calendarEventId}`, {
        method: "PUT",
        body: JSON.stringify(toEvent(todo)),
    });

export const deleteEvent = (eventId) =>
    calendarFetch(`/${eventId}`, { method: "DELETE" });

// 토큰이 만료(401)됐을 때 호출해서 연결 상태를 초기화
export const disconnectGoogle = () => {
    accessToken = null;
};