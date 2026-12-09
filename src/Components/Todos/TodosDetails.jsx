import { TiLockClosed, TiLockOpen } from "react-icons/ti";
import { SiPinboard } from "react-icons/si";
import { RiUnpinLine } from "react-icons/ri";
import { HiOutlineDownload } from "react-icons/hi";
import { MdDeleteForever } from "react-icons/md";
import ConfirmModal from "../Common/Confirm";
import { useState } from "react";
import { UseTodo } from "../../Context/TodosContext";
import { jsPDF } from "jspdf";
import { FormatDate } from "../../hooks/FormateDate";

function TodoDetails({ todo, softDelete }) {

    const { togglePin, toggleLock } = UseTodo();
    const [showConfirm, setShowConfirm] = useState(false);

    const handleDeleteClick = (e) => {
        e.stopPropagation();
        setShowConfirm(true);
    };

    const handleConfirmDelete = () => {
        setShowConfirm(false);
        softDelete(todo.id);
    };

    const handlePinToggle = (e) => {
        e.stopPropagation();
        togglePin(todo.id);
    };

    const handleLockToggle = (e) => {
        e.stopPropagation();
        toggleLock(todo.id);
    };

    const handleDownloadPdf = (todo) => {
        const doc = new jsPDF();
        const taskTitle = todo.title || todo.text || "제목 없는 할 일";
        const content = `Title: ${taskTitle}\n${todo.content ? `Content: ${todo.content}\n` : ""}\nCreated At: ${todo.createdAt}\nLast Updated: ${todo.lastUpdateAt}`;
        doc.text(content, 10, 10);
        doc.save(`${taskTitle}.pdf`);
    };

    return (
        <>
            <div className="animate-fadeSideIn shadow-[0px_4px_12px_rgba(0,0,0,0.3)] flex flex-col max-[550px]:gap-3 bg-white dark:bg-[#25252f] absolute top-5.5 right-0 max-[550px]:top-7 max-[550px]:p-3 w-40 p-1.5 rounded-lg z-20 border border-gray-200 dark:border-white/10">

                {/* Pin / Unpin */}
                <p onClick={handlePinToggle}
                    className="text-sm text-gray-900 dark:text-gray-100 font-semibold flex items-center gap-2 cursor-pointer hover:bg-[#DCE8DE] dark:hover:bg-white/10 hover:text-[#254F3C] dark:hover:text-[#A9BDAA] rounded-md h-10 px-2 transition-all duration-200">
                    {todo?.isPinned ? (
                        <>
                            <RiUnpinLine className="text-[#254F3C] dark:text-[#A9BDAA]" /> 고정 해제
                        </>
                    ) : (
                        <>
                            <SiPinboard className="text-[#254F3C] dark:text-[#A9BDAA] transform scale-x-[-1]" /> 상단 고정
                        </>
                    )}
                </p>

                {/* Lock / Unlock */}
                <p onClick={handleLockToggle}
                    className="text-sm text-gray-900 dark:text-gray-100 font-semibold flex items-center gap-2 cursor-pointer hover:bg-[#DCE8DE] dark:hover:bg-white/10 rounded-md h-10 px-2 transition-all duration-200">
                    {todo?.isLocked ? <><TiLockOpen className="text-[#254F3C] dark:text-[#A9BDAA]" /> 잠금 해제 </> : <><TiLockClosed className="text-[#254F3C] dark:text-[#A9BDAA]" /> 잠금</>}
                </p>

                {/* Download Buttons */}
                <p className="text-sm text-gray-900 dark:text-gray-100 font-semibold flex items-center gap-2 cursor-pointer hover:bg-[#DCE8DE] dark:hover:bg-white/10 hover:text-[#254F3C] dark:hover:text-[#A9BDAA] rounded-md h-10 px-2 transition-all duration-200"
                    onClick={() => handleDownloadPdf(todo)}>
                    <HiOutlineDownload className="text-[#254F3C] dark:text-[#A9BDAA]" /> 다운로드
                </p>

                {/* Created / Updated */}
                <p className="text-sm text-gray-800 dark:text-gray-200 font-semibold flex flex-col hover:bg-[#DCE8DE] dark:hover:bg-white/10 hover:text-[#254F3C] dark:hover:text-[#A9BDAA] rounded-md h-10 px-2 transition-all duration-200">
                    생성일: <span className="font-normal text-[11px] text-gray-500 dark:text-gray-400">{FormatDate(todo?.createdAt)}</span>
                </p>

                <p className="text-sm text-gray-800 dark:text-gray-200 font-semibold flex flex-col hover:bg-[#DCE8DE] dark:hover:bg-white/10 hover:text-[#254F3C] dark:hover:text-[#A9BDAA] rounded-md h-10 px-2 transition-all duration-200">
                    최종 수정일: <span className="font-normal text-[11px] text-gray-500 dark:text-gray-400">{FormatDate(todo?.lastUpdateAt)}</span>
                </p>

                {/* Footer Actions */}
                <div className="flex border-t border-gray-200 dark:border-white/10 mt-3 items-center justify-end pt-2">
                    <MdDeleteForever onClick={handleDeleteClick} className="cursor-pointer text-3xl p-1.5 hover:scale-115 text-gray-700 dark:text-gray-300 hover:text-red-600 transition-all duration-200"
                    />
                </div>

            </div>

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={showConfirm}
                confirmText={"삭제"}
                classes={'bg-red-500 hover:bg-red-600'}
                title={"할 일을 휴지통으로 이동할까요?"}
                message={"이 할 일을 휴지통으로 이동하시겠습니까?"}
                onCancel={() => setShowConfirm(false)}
                onConfirm={handleConfirmDelete}
            />

        </>
    );
}

export default TodoDetails;
