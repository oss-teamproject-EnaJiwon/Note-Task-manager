// src/Context/GoogleCalendarContext.jsx
// 구글 캘린더 연결 상태를 앱 전체(헤더 + Tasks 화면)에서 같이 쓰기 위한 Context

import { createContext, useContext, useState } from "react";
import { connectGoogle, disconnectGoogle, isConnected } from "../services/googleCalendar";

const GoogleCalendarContext = createContext({
    googleConnected: false,
    connect: async () => { },
    markDisconnected: () => { },
});

export function GoogleCalendarProvider({ children }) {
    const [googleConnected, setGoogleConnected] = useState(isConnected());

    // 헤더의 프로필 버튼에서 호출 (버튼 클릭 같은 사용자 동작에서 불려야 팝업이 막히지 않음)
    const connect = async () => {
        try {
            await connectGoogle();
            setGoogleConnected(true);
        } catch (e) {
            console.error(e);
            alert("Google Calendar 연결에 실패했어요. 콘솔을 확인해 주세요.");
        }
    };

    // 토큰 만료(401) 등으로 연결이 풀렸을 때
    const markDisconnected = () => {
        disconnectGoogle();
        setGoogleConnected(false);
    };

    return (
        <GoogleCalendarContext.Provider value={{ googleConnected, connect, markDisconnected }}>
            {children}
        </GoogleCalendarContext.Provider>
    );
}

export const useGoogleCalendar = () => useContext(GoogleCalendarContext);