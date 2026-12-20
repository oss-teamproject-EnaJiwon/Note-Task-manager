// Format full date + time
export function FormatDateShort(dateString) {
    const date = new Date(dateString);

    if (isNaN(date)) return "날짜 오류";

    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    return `${year}년 ${month}월 ${day}일`;
}

// Format short date
export function FormatDate(dateString) {
    const date = new Date(dateString);

    if (isNaN(date)) return "날짜 오류";

    return date.toLocaleString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
}
