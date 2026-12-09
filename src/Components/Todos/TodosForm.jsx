import { IoChevronBack } from "react-icons/io5";
import { GiCheckMark } from "react-icons/gi";
import { RiCloseFill } from "react-icons/ri";
import { BsThreeDotsVertical } from "react-icons/bs";
import { useEffect, useState } from "react";
import { UseTodo, TODO_CATEGORIES } from "../../Context/TodosContext";
import TodoDetails from "./TodosDetails";

function TodoForm({ selectedTodo, closeForm }) {
  const { todos, UpdateTodo, addTodo, softDelTodo } = UseTodo();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(TODO_CATEGORIES[0]); // 기본값 "업무"
  const [dueDate, setDueDate] = useState("");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    if (selectedTodo) {
      setTitle(selectedTodo.title || "");
      setContent(selectedTodo.content || "");
      setCategory(selectedTodo.category || TODO_CATEGORIES[0]);
      setDueDate(selectedTodo.dueDate || "");
    } else {
      setTitle("");
      setContent("");
      setCategory(TODO_CATEGORIES[0]);
      setDueDate("");
    }
  }, [selectedTodo]);

  const currentTodo = selectedTodo
    ? todos.find((n) => n.id === selectedTodo.id)
    : {
        id: "temp",
        title,
        content,
        isPinned: false,
        isDeleted: false,
        isCompleted: false,
        createdAt: new Date().toISOString(),
        lastUpdateAt: new Date().toISOString(),
      };

  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;

    if (selectedTodo) {
      UpdateTodo(selectedTodo.id, { title, content, category, dueDate });
    } else {
      addTodo({
        id: Date.now(),
        title,
        content,
        category,
        dueDate,
        createdAt: new Date().toISOString(),
        lastUpdateAt: new Date().toISOString(),
        isPinned: false,
        isDeleted: false,
        isCompleted: false,
      });
    }

    closeForm();
    setTitle("");
    setContent("");
    setCategory(TODO_CATEGORIES[0]);
    setDueDate("");
  };

  const handleDetailsToggle = (e) => {
    e.stopPropagation();
    setIsDetailsOpen(!isDetailsOpen);
  };

  const handleSoftDelete = (id) => {
    softDelTodo(id);
    closeForm();
  };

  return (
    <div className="absolute inset-0 top-0 left-0 w-full h-full bg-black/30 backdrop-blur-xs flex items-center justify-center z-50 animate-fadeIn">
      {/* Close Button */}
      <RiCloseFill
        onClick={closeForm}
        className="max-[550px]:hidden absolute top-3 right-3 hover:scale-110 duration-200 cursor-pointer text-3xl text-gray-700 dark:text-gray-300 hover:text-red-500 transition-all"
      />

      <div className="relative bg-white dark:bg-[#1e1e26] backdrop-blur-xl border border-gray-200 dark:border-white/10 w-[85%] max-w-2xl h-[80%] max-[550px]:w-[100%] max-[550px]:h-[100%] max-[550px]:rounded-none rounded-2xl shadow-xl overflow-hidden flex flex-col transition-all duration-300">
        {/* Top Bar */}
        <div className="flex items-center justify-between p-2 border-b border-gray-200 dark:border-white/10">
          <IoChevronBack
            onClick={closeForm}
            className="cursor-pointer hover:scale-110 duration-200 text-2xl text-gray-700 dark:text-gray-300 hover:text-gray-500 dark:hover:text-gray-400 transition-all"
          />
          <GiCheckMark
            onClick={handleSave}
            className="cursor-pointer hover:scale-110 duration-200 text-2xl text-[#254F3C] dark:text-[#A9BDAA] hover:text-[#386B50] transition-all"
          />
        </div>

        {/* Title + Menu */}
        <div className="flex items-center justify-between px-4 py-2">
          <input
            type="text"
            placeholder="할 일 제목..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent px-3 py-1.5 rounded-md border-b-2 border-gray-300 dark:border-gray-600 outline-none focus:border-[#254F3C] dark:focus:border-[#A9BDAA] text-lg font-semibold text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-300"
            autoFocus
            spellCheck="false"
          />
          <div className="relative ml-2">
            <BsThreeDotsVertical
              onClick={handleDetailsToggle}
              className={`cursor-pointer text-xl hover:scale-110 duration-200 hover:text-[#254F3C] dark:hover:text-[#A9BDAA] ${isDetailsOpen ? "text-[#254F3C] dark:text-[#A9BDAA]" : "text-gray-600 dark:text-gray-400"} transition-all`}
            />
            {isDetailsOpen && (
              <TodoDetails
                key={currentTodo.id}
                todo={currentTodo}
                softDelete={handleSoftDelete}
              />
            )}
          </div>
        </div>

        {/* 카테고리 선택 드롭다운 */}
        <div className="flex items-center gap-2 px-4 pt-3">
          <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
            카테고리
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-[#78927A]/40 cursor-pointer"
          >
            {TODO_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="dark:bg-[#1e1e26]">
                {cat}
              </option>
            ))}
          </select>
          {/* 마감일자 선택 달력 */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
              마감일
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-[#78927A]/40 cursor-pointer"
            />
          </div>
        </div>

        {/* Content Area */}
        <textarea
          placeholder="할 일을 입력하세요..."
          value={content}
          spellCheck="false"
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 m-4 mt-2 p-4 rounded-xl bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 outline-none shadow-inner resize-none text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-[#78927A]/40 dark:focus:ring-[#A9BDAA]/40 transition-all duration-300"
        ></textarea>
      </div>
    </div>
  );
}

export default TodoForm;
