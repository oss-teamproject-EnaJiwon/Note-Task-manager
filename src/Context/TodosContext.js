import { createContext, useContext } from "react";

// 카테고리 목록 상수 정의
export const TODO_CATEGORIES = ["업무", "개인", "공부", "기타"];

export const TodoContext = createContext({
    todos: [
        {
            id: 1,
            title: 'First Todo.',
            content:'This is the content for first todo.',
            isCompleted: false,
            isPinned: false,
            isDeleted: false,
            createdAt: new Date().toISOString(),
            lastUpdateAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
        },
    ],

    addTodo: (todo) => { },
    UpdateTodo: (id, updatedTodo) => { },
    softDelTodo: (id) => { },
    permanentDelTodo: (id) => { },
    openForm: (note) => { },
    closeForm: () => { },
    restoreTodo: (id) => { },
    togglePin: (id) => { },
    toggleComplete: (id) => { },
    toggleLock: (id) => { },
});

export const UseTodo = () => {
    return useContext(TodoContext);
}