import { useEffect, useState, useRef } from "react"
import SearchBar from "../Common/SearchBar"
import TodosList from "./TodosList"
import TodosForm from "./TodosForm"
import { FaRegPenToSquare, FaBars } from "react-icons/fa6";
import { RiCloseFill } from "react-icons/ri";
import { LuNotebook } from "react-icons/lu";
import TodosSideBar from './TodosSidebar'
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { TodoContext, TODO_CATEGORIES } from "../../Context/TodosContext" // ✅ TODO_CATEGORIES 추가
import { isConnected, createEvent, updateEvent, deleteEvent } from "../../services/googleCalendar"; // ✅ 구글 캘린더 연동
import { useGoogleCalendar } from "../../Context/GoogleCalendarContext"; // ✅ 연결 상태는 헤더 프로필 버튼과 공유

function TodosApp() {

    const [todos, setTodos] = useState([]);
    const [selectedTodo, setSelectedTodo] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSideBarOpen, setIsSideBarOpen] = useState(false);
    const [activeFolder, setActiveFolder] = useState('전체 할 일');
    const [selectedCategory, setSelectedCategory] = useState("전체");
    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [loaded, setLoaded] = useState(false);
    const { googleConnected, markDisconnected } = useGoogleCalendar();
    const syncedOnce = useRef(false);
    const [activeFolderView, setActiveFolderView] = useState(
        <div className="flex items-center gap-2 h-6">
            <LuNotebook /> 전체 할 일
        </div>
    );

    const searchInputRef = useRef(null);

    // Debounce search input
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchInput);
        }, 300);
        return () => clearTimeout(handler);
    }, [searchInput]);

    // Load saved notes
    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('myTasks'));
        if (saved && saved.length > 0){
            setTodos(saved.map(({text, ...todo})=>({
                ...todo,
                title: todo.title ?? text ?? '',
                content: todo.content ?? '',
            })));
        }
        setLoaded(true);
    }, []);

    // Save notes to local storage
    useEffect(() => {
        localStorage.setItem('myTasks', JSON.stringify(todos));
    }, [todos]);

    // ───────── Google Calendar sync helpers ─────────

    // 캘린더 이벤트 ID를 할 일에 저장 (수정/삭제할 때 필요)
    const saveEventId = (id, eventId) => {
        setTodos(prev => prev.map(t => (t.id === id ? { ...t, calendarEventId: eventId } : t)));
    };

    // 이미 지워진 이벤트(404/410)는 성공으로 취급
    const removeEvent = async (eventId) => {
        try {
            await deleteEvent(eventId);
        } catch (e) {
            if (e.status !== 404 && e.status !== 410) throw e;
        }
    };

    const handleSyncError = (e) => {
        console.error("Calendar sync failed", e);
        if (e.status === 401) {
            // 토큰 만료 -> 다시 연결 필요 (헤더 프로필 버튼이 다시 활성화됨)
            markDisconnected();
            alert("Google Calendar 연결이 만료되었어요. 오른쪽 위 프로필 버튼을 눌러 다시 연결해 주세요.");
        }
    };

    // 할 일 한 건을 캘린더 상태에 맞추기
    // - 마감일 있음 + 이벤트 있음 -> 수정 / 이벤트 없음 -> 생성
    // - 마감일 없음 + 이벤트 있음 -> 삭제
    const syncTodo = async (todo) => {
        if (!isConnected()) return; // 연결 안 됐으면 건너뜀 (나중에 연결할 때 한꺼번에 올림)

        try {
            if (todo.dueDate) {
                if (todo.calendarEventId) {
                    try {
                        await updateEvent(todo);
                    } catch (e) {
                        if (e.status === 404 || e.status === 410) {
                            // 캘린더에서 직접 지운 경우 -> 새로 만들기
                            const ev = await createEvent(todo);
                            saveEventId(todo.id, ev.id);
                        } else {
                            throw e;
                        }
                    }
                } else {
                    const ev = await createEvent(todo);
                    saveEventId(todo.id, ev.id);
                }
            } else if (todo.calendarEventId) {
                await removeEvent(todo.calendarEventId);
                saveEventId(todo.id, null);
            }
        } catch (e) {
            handleSyncError(e);
        }
    };

    // 구글 연결 직후(또는 연결된 상태로 Tasks 화면에 들어왔을 때) 한 번만:
    // 연결 전에 만든 '마감일 있는 할 일'을 캘린더로 보내기
    useEffect(() => {
        if (!googleConnected) {
            syncedOnce.current = false; // 연결이 풀리면 다음 연결 때 다시 실행
            return;
        }
        if (!loaded || syncedOnce.current) return;
        syncedOnce.current = true;

        (async () => {
            const unsynced = todos.filter(t => !t.isDeleted && t.dueDate && !t.calendarEventId);
            for (const t of unsynced) {
                await syncTodo(t);
            }
        })();
    }, [googleConnected, loaded]);

    // ───────── CRUD logic ─────────
    const addTodo = (newTodo) => {
        const todo = { id: Date.now(), calendarEventId: null, ...newTodo };
        setTodos(prevTodos => [todo, ...prevTodos]);
        syncTodo(todo);
    };

    const UpdateTodo = (id, updatedTodo) => {
        const current = todos.find(t => t.id === id);
        setTodos(prevTodos =>
            prevTodos.map(todo =>
                todo.id === id ? { ...todo, ...updatedTodo, lastUpdateAt: new Date().toISOString() } : todo
            )
        );
        if (current) syncTodo({ ...current, ...updatedTodo });
    };

    const softDelTodo = (id) => {
        const target = todos.find(t => t.id === id);
        setTodos(prevTodos => prevTodos.map(todo => todo.id === id ? { ...todo, isDeleted: true } : todo));

        // 휴지통으로 가면 캘린더 일정도 지움 (복원하면 다시 생성됨)
        if (target?.calendarEventId && isConnected()) {
            removeEvent(target.calendarEventId)
                .then(() => saveEventId(id, null))
                .catch(handleSyncError);
        }
    };

    const restoreTodo = (id) => {
        const target = todos.find(t => t.id === id);
        setTodos(prevTodos => prevTodos.map(todo => todo.id === id ? { ...todo, isDeleted: false } : todo));
        if (target) syncTodo({ ...target, isDeleted: false });
    };

    const togglePin = (id) => {
        setTodos(prevTodos => prevTodos.map(todo => todo.id === id ? { ...todo, isPinned: !todo.isPinned } : todo));
    };

    const toggleLock = (id) => {
        setTodos(prevTodos => prevTodos.map(todo => todo.id === id ? { ...todo, isLocked: !todo.isLocked } : todo));
    };

    const toggleComplete = (id) => {
        const target = todos.find(t => t.id === id);
        setTodos(prevTodos => prevTodos.map(todo => todo.id === id ? { ...todo, isCompleted: !todo.isCompleted, completedAt: !todo.isCompleted ? new Date().toISOString():null, } : todo));

        // 이미 캘린더에 올라간 할 일이면 제목에 ✅ 표시를 반영
        if (target?.calendarEventId) {
            syncTodo({ ...target, isCompleted: !target.isCompleted });
        }
    }

    const permanentDelTodo = (id) => {
        const target = todos.find(t => t.id === id);
        setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));

        if (target?.calendarEventId && isConnected()) {
            removeEvent(target.calendarEventId).catch(handleSyncError);
        }
    };

    const openForm = (todo) => {
        setSelectedTodo(todo);
        setIsFormOpen(true);
    };

    const closeForm = () => {
        setSelectedTodo(null);
        setIsFormOpen(false);
    };

    const toggleSideBar = () => {
        setIsSideBarOpen(prev => !prev);
    };

    const handleSelectFolder = (folderLabel, FolderIcon) => {
        setActiveFolder(folderLabel);
        setActiveFolderView(
            <div className="flex items-center gap-2 justify-center h-6">
                {FolderIcon} {folderLabel}
            </div>
        );
    };

    // Keyboard shortcuts: Ctrl/Cmd+N -> new task, "/" -> focus search, Esc -> close form
    useKeyboardShortcuts({
        onNew: () => openForm(null),
        onFocusSearch: () => searchInputRef.current?.focus(),
        onEscape: () => {
            if (isFormOpen) closeForm();
        },
    });

    return (
        <TodoContext.Provider value={{ todos, addTodo, UpdateTodo, softDelTodo, permanentDelTodo, togglePin, toggleLock, restoreTodo, toggleComplete, openForm, closeForm }}>

            <div className="flex relative animate-fadeIn">

                {/* Sidebar (hidden on small screens) */}
                <TodosSideBar
                    isOpen={isSideBarOpen}
                    onSelectFolder={handleSelectFolder}
                    todos={todos}
                />

                {/* Main Content */}
                <div className="relative w-full lg:w-[80%] h-[95vh] bg-[#F7F2EA] dark:bg-[#1a1a22] rounded-tr-md rounded-br-md p-2 pb-9 flex flex-col items-center gap-2 max-[550px]:gap-3.5 overflow-hidden transition-colors duration-300">

                    {/* Search Bar */}
                    <SearchBar
                        ref={searchInputRef}
                        placeholder={'할 일 검색... (/ 키로 바로 입력)'}
                        searchInput={searchInput} setSearchInput={setSearchInput}
                        className='text-[#254F3C] hover:text-[#254F3C]'
                    />

                    {/* Folder Header */}
                    <div className="flex items-center justify-center text-xs font-semibold h-6 text-white rounded px-3 cursor-pointer bg-[#386B50]">
                        {activeFolderView}
                    </div>

                    {/* 카테고리 필터 버튼 바 */}
                    <div className="flex items-center gap-1.5 flex-wrap justify-center my-1">
                        {["전체", ...TODO_CATEGORIES].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                                    selectedCategory === cat
                                        ? "bg-[#254F3C] text-white shadow-sm"
                                        : "bg-white dark:bg-[#25252f] text-gray-600 dark:text-gray-300 hover:bg-[#DCE8DE] dark:hover:bg-white/10"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* selectedCategory prop 추가 */}
                    <TodosList
                        activeFolder={activeFolder}
                        searchInput={debouncedSearch}
                        selectedCategory={selectedCategory}
                    />


                    {isFormOpen && <TodosForm selectedTodo={selectedTodo} closeForm={closeForm} />}

                    {/* Floating Add Button */}
                    <div
                        onClick={() => openForm(null)}
                        className="group absolute bottom-20 right-10 max-[550px]:right-6 bg-white rounded-full shadow-xl p-4 max-[550px]:p-4.5 cursor-pointer text-[#254F3C] hover:scale-[1.1] hover:shadow-3xl transition-all duration-300 animate-fadeIn"
                    >
                        <FaRegPenToSquare className="text-xl" />
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-1 py-1 text-xs font-semibold text-white bg-[#254F3C] rounded-md shadow-[0px_0px_8px_2px_rgba(37,79,60,0.6)] opacity-0 scale-90 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300 ease-out pointer-events-none whitespace-nowrap">
                            새 할 일 <span className="opacity-70">(N 키)</span>
                        </span>
                    </div>

                    {/* Toggle Sidebar Button (visible only on small screens) */}
                    {!isSideBarOpen ? (
                        <FaBars
                            onClick={toggleSideBar}
                            className="lg:hidden absolute top-4 left-3.5 text-xl max-[550px]:text-2xl text-[#254F3C] cursor-pointer animate-fadeIn"
                        />
                    ) : (
                        <RiCloseFill
                            onClick={toggleSideBar}
                            className="lg:hidden absolute  top-3 left-2.5 text-3xl max-[550px]:text-4xl text-white font-bold cursor-pointer animate-fadeIn z-100"
                        />
                    )}

                </div>
            </div>
        </TodoContext.Provider>
    );
}

export default TodosApp;