import { UseTodo } from "../../Context/TodosContext";
import TodosCard from "./TodosCard";
import { LuInbox, LuListTodo } from "react-icons/lu";

function TodosList({ activeFolder, searchInput, selectedCategory }) {
  const { todos, openForm } = UseTodo();

  const filteredTodos = todos
    .filter((todo) => {
      const matchSearch =
        todo.title
          ?.toLocaleLowerCase()
          .includes(searchInput.toLocaleLowerCase()) ||
        todo.content
          ?.toLocaleLowerCase()
          .includes(searchInput.toLocaleLowerCase());

      // 카테고리 일치 여부 확인 ("전체"면 무조건 true)
      const matchCategory =
        !selectedCategory ||
        selectedCategory === "전체" ||
        todo.category === selectedCategory;

      if (activeFolder === "All Tasks" || activeFolder === "전체 할 일")
        return !todo.isDeleted && matchSearch && matchCategory;
      if (activeFolder === "Pinned Tasks" || activeFolder === "고정된 할 일")
        return todo.isPinned && !todo.isDeleted && matchSearch && matchCategory;
      if (activeFolder === "Pending Tasks" || activeFolder === "진행 중")
        return !todo.isCompleted && !todo.isDeleted && matchSearch && matchCategory;
      if (activeFolder === "Completed Tasks" || activeFolder === "완료됨")
        return todo.isCompleted && !todo.isDeleted && matchSearch && matchCategory;
      if (activeFolder === "Locked Tasks" || activeFolder === "잠긴 할 일")
        return todo.isLocked && !todo.isDeleted && matchSearch && matchCategory;
      if (activeFolder === "Recycle Bin" || activeFolder === "휴지통")
        return todo.isDeleted && matchSearch && matchCategory;

      return !todo.isDeleted && matchSearch && matchCategory;
    })
    .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

  if (filteredTodos.length === 0) {
    const hasAnyTodosAtAll = todos.length > 0;
    const isSearching = searchInput.trim().length > 0;
    const isAllView =
      activeFolder === "All Todos" ||
      activeFolder === "All Tasks" ||
      activeFolder === "전체 할 일";

    // Case 1: Genuinely brand-new user — nothing created yet anywhere.
    if (!hasAnyTodosAtAll && isAllView && !isSearching) {
      return (
        <div className="w-full flex flex-col items-center justify-center h-[60vh] text-gray-600 animate-fadeIn px-4">
          <TodoIllustration />
          <p className="font-semibold text-lg text-gray-800 mt-4">
            아직 등록된 할 일이 없습니다.
          </p>
          <p className="text-sm text-gray-400 mt-1 text-center max-w-[260px]">
            크고 작은 할 일을 추가해 보세요. 해야 할 일들을 한눈에 관리할 수 있어요.
          </p>
          <button
            onClick={() => openForm(null)}
            className="mt-5 flex items-center gap-2 bg-[#254F3C] hover:bg-[#386B50] text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
          >
            <LuListTodo className="text-base" />
            첫 할 일 추가하기
          </button>
          <p className="text-xs text-gray-400 mt-3">
            또는{" "}
            <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-600 font-mono">
              N
            </kbd>
          </p>
        </div>
      );
    }

    // Case 2: Searching and nothing matches.
    if (isSearching) {
      return (
        <div className="w-full flex flex-col items-center justify-center h-[60vh] text-gray-600 animate-fadeIn px-4">
          <LuInbox className="text-6xl mb-3 text-gray-400" />
          <p className="font-semibold text-lg text-gray-800">
            "{searchInput}"에 대한 검색 결과가 없습니다.
          </p>
          <p className="text-sm text-gray-400 mt-1 text-center max-w-[260px]">
            다른 검색어로 찾거나 다른 폴더를 확인해 보세요.
          </p>
        </div>
      );
    }

    // Case 3: A specific filter (Pinned, Pending, Completed, Locked, Recycle Bin) is just empty.
    const folderMessages = {
      "고정된 할 일": "중요한 할 일의 핀 아이콘을 눌러 여기에 고정해 보세요.",
      "진행 중": "진행 중인 할 일이 없습니다 — 모든 일을 마치셨네요!",
      "완료됨": "아직 완료된 할 일이 없습니다 — 마친 일들이 이곳에 표시됩니다.",
      "잠긴 할 일": "할 일의 자물쇠 아이콘을 눌러 잠그면 여기에 표시됩니다.",
      "휴지통": "삭제된 할 일은 영구 삭제되기 전까지 이곳에 보관됩니다.",
    };

    return (
      <div className="w-full flex flex-col items-center justify-center h-[60vh] text-gray-600 animate-fadeIn px-4">
        <LuInbox className="text-6xl mb-3 text-gray-400" />
        <p className="font-semibold text-lg text-gray-800">
          {activeFolder}에 항목이 없습니다
        </p>
        <p className="text-sm text-gray-400 mt-1 text-center max-w-[260px]">
          {folderMessages[activeFolder] ||
            "새 할 일을 추가하거나 휴지통에서 복원해 보세요."}
        </p>
      </div>
    );
  }

  return (
    <div
      key={activeFolder}
      className="w-[80%] max-[550px]:w-[95%] flex flex-col gap-4 p-3 pt-4 overflow-y-auto rounded-md animate-fadeIn scrollbar-hide"
    >
      {filteredTodos.map((todo) => (
        <TodosCard
          key={todo.id}
          todo={todo}
          isRecycleBin={
            activeFolder === "휴지통" || activeFolder === "Recycle Bin"
          }
        />
      ))}
    </div>
  );
}

// Small inline illustration — no external image asset needed, matches brand color
function TodoIllustration() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none">
      <rect x="22" y="14" width="76" height="20" rx="6" fill="#DCE8DE" />
      <rect x="22" y="40" width="76" height="20" rx="6" fill="#DCE8DE" />
      <rect
        x="22"
        y="66"
        width="76"
        height="20"
        rx="6"
        fill="#A9BDAA"
        fillOpacity="0.12"
      />
      <rect
        x="28"
        y="20"
        width="8"
        height="8"
        rx="2"
        stroke="#386B50"
        strokeWidth="1.8"
      />
      <rect
        x="28"
        y="46"
        width="8"
        height="8"
        rx="2"
        stroke="#386B50"
        strokeWidth="1.8"
      />
      <path
        d="M28.5 76.5l2.2 2.2 5-5"
        stroke="#254F3C"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="44"
        y1="24"
        x2="82"
        y2="24"
        stroke="#78927A"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.4"
      />
      <line
        x1="44"
        y1="50"
        x2="76"
        y2="50"
        stroke="#78927A"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.4"
      />
      <line
        x1="44"
        y1="76"
        x2="70"
        y2="76"
        stroke="#254F3C"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

export default TodosList;
