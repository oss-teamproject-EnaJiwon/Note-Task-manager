import { useState } from "react";
import { SiPinboard } from "react-icons/si";
import { MdDeleteForever, MdRestore, MdEdit } from "react-icons/md";
import { TiLockClosed, TiLockOpen } from "react-icons/ti";
import { UseNote } from "../../Context/NotesContext";
import ConfirmModal from "../Common/Confirm";
import PinModal from "../Common/PinModal";
import { FormatDateShort } from "../../hooks/FormateDate";
import { RiUnpinLine } from "react-icons/ri";

function NoteCard({ note, isRecycleBin }) {
  const {
    openForm,
    softDelNote,
    permanentDelNote,
    restoreNote,
    toggleLock,
    togglePin,
  } = UseNote();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);

  // Lock feature state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showPinPrompt, setShowPinPrompt] = useState(false);

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = () => {
    setShowDeleteConfirm(false);
    if (isRecycleBin) {
      permanentDelNote(note.id);
    } else {
      softDelNote(note.id);
    }
  };

  const handleRestoreClick = (e) => {
    e.stopPropagation();
    setShowRestoreConfirm(true);
  };

  const handleConfirmRestore = () => {
    setShowRestoreConfirm(false);
    restoreNote(note.id);
  };

  // Lock feature handlers
  const handleLockToggle = (e) => {
    e.stopPropagation();

    if (!note.isLocked) {
      // Not locked yet -> lock it now, no PIN needed to lock
      toggleLock(note.id);
      setIsUnlocked(false);
    } else if (isUnlocked) {
      // Locked, but currently revealed -> just re-hide it, no PIN needed to hide
      setIsUnlocked(false);
    } else {
      // Locked and hidden -> PIN needed to view it
      setShowPinPrompt(true);
    }
  };

  const handlePinToggle = (e) => {
    e.stopPropagation();
    togglePin(note.id);
  };

  const handleCardClick = () => {
    if (isHidden) {
      setShowPinPrompt(true);
      return;
    }
    if (!isRecycleBin && window.innerWidth <= 550) {
      openForm(note);
    }
  };

  const handlePinSuccess = () => {
    setIsUnlocked(true);
    setShowPinPrompt(false);
  };

  const isHidden = note.isLocked && !isUnlocked;

  return (
    <>
      <div
        onClick={handleCardClick}
        className={`
        bg-white dark:bg-[#25252f]
        rounded-md 
        shadow-[-1px_2px_4px_rgba(0,0,0,0.3)]
        p-2
        relative 
        overflow-hidden 
        flex flex-col 
        items-center
        transition-all duration-300 ease-in-out
        cursor-pointer
        hover:-translate-y-0.5
        h-[140px]
        xs:h-[140px] sm:h-[150px] md:h-[170px] 2xl:h-[200px]
        sm:min-w-[100px] md:min-w-[110px] lg:min-w-[140px] xl:min-w-[170px]
        animate-fadeIn
        ${
          !isRecycleBin
            ? "hover:bg-[#E9DDCC] dark:hover:bg-[#2c2c38]"
            : "opacity-80 cursor-not-allowed"
        }
    `}
      >
        {/* Locked overlay — blurs content until PIN is entered */}
        {isHidden && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1.5 bg-white/70 backdrop-blur-sm">
            <TiLockClosed className="text-2xl text-gray-500" />
            <span className="text-xs font-semibold text-gray-500">잠김</span>
          </div>
        )}

        {/* Title...... */}

        <div
          className={`flex justify-between items-center gap-2 w-[96%] ${isHidden ? "blur-sm select-none" : ""}`}
        >
          <div className="flex items-center gap-3 w-[75%]">
            {note?.isPinned ? (
              <div className="bg-blue-600 w-0.5 h-0.5 rounded-full shadow-[0px_0px_5px_2.5px_rgba(0,0,255,1)]"></div>
            ) : (
              <div className="bg-orange-600 w-0.5 h-0.5 rounded-full shadow-[0px_0px_5px_2.5px_rgba(255,0,0,1)]"></div>
            )}

            <h2 className="font-semibold text-gray-800 dark:text-gray-100 line-clamp-1 text-md max-[550px]:text-sm overflow-hidden">
              {note.title ? note.title : "제목 없음"}
            </h2>
          </div>

          {!isRecycleBin && (
            <button
              type="button"
              onClick={handlePinToggle}
              title={note.isPinned ? "고정 해제" : "상단 고정"}
              className="cursor-pointer p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-transform duration-200 hover:scale-115"
            >
              {note.isPinned ? (
                <SiPinboard className="text-lg sm:text-xl text-[#594437] dark:text-[#D4BFA5] transform scale-x-[-1]" />
              ) : (
                <RiUnpinLine className="text-lg sm:text-xl text-gray-400 hover:text-[#594437] dark:hover:text-[#D4BFA5]" />
              )}
            </button>
          )}
        </div>

        {/* Content....... */}
        <div
          className={`w-full h-full overflow-hidden ${isHidden ? "blur-sm select-none" : ""}`}
        >
          <p className="px-2 max-[550px]:px-1 py-0.5 text-gray-700 dark:text-gray-300 text-sm max-sm:text-xs truncate overflow-hidden text-ellipsis whitespace-normal line-clamp-4 max-sm:line-clamp-5">
            {note.content || "내용 없음..."}
          </p>
        </div>

        {/* Footer Actions */}
        <div
          className={`flex items-center justify-between absolute bottom-3 left-3 right-3 max-[550px]:bottom-1.5 max-[550px]:left-2 max-[550px]:right-1.5 ${isHidden ? "pointer-events-none blur-sm" : ""}`}
        >
          {isRecycleBin && (
            <div className="relative group">
              <MdRestore
                onClick={handleRestoreClick}
                className="cursor-pointer text-lg sm:text-xl text-gray-600 hover:text-blue-600 hover:scale-115 transition-transform duration-200"
              />
              <span className="absolute bottom-full left-1/1 -translate-x-1/2 mb-1.5 px-1 py-1 text-xs font-semibold text-white bg-[#594437] rounded-md shadow-[0px_0px_8px_2px_rgba(89,68,55,0.6)] opacity-0 scale-90 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300 ease-out pointer-events-none whitespace-nowrap">
                복원
              </span>
            </div>
          )}

          {!isRecycleBin && (
            <span className="text-xs max-[550px]:text-[9px] font-semibold text-gray-700">
              {FormatDateShort(note?.createdAt)}
            </span>
          )}

          <div className="flex items-center gap-6  absolute right-0 bottom-0">
            {!isRecycleBin && (
              <div className="relative group max-[550px]:hidden">
                {isHidden ? (
                  <TiLockClosed
                    onClick={handleLockToggle}
                    className="cursor-pointer text-md text-gray-600 hover:text-[#594437] hover:scale-120 transition-transform duration-200"
                  />
                ) : (
                  <TiLockOpen
                    onClick={handleLockToggle}
                    className="cursor-pointer text-md text-gray-600 hover:text-[#594437] hover:scale-120 transition-transform duration-200"
                  />
                )}
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-1 py-1 text-xs font-semibold text-white bg-[#594437] rounded-md shadow-[0px_0px_8px_2px_rgba(89,68,55,0.6)] opacity-0 scale-90 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300 ease-out pointer-events-none whitespace-nowrap">
                  {isHidden ? "잠금 해제" : "잠금"}
                </span>
              </div>
            )}

            {!isRecycleBin && (
              <div className="relative group max-[550px]:hidden">
                <MdEdit
                  onClick={() => openForm(note)}
                  className="cursor-pointer text-md text-gray-600 hover:text-green-600 hover:scale-120 transition-transform duration-200"
                />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-1 py-1 text-xs font-semibold text-white bg-[#594437] rounded-md shadow-[0px_0px_8px_2px_rgba(89,68,55,0.6)] opacity-0 scale-90 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300 ease-out pointer-events-none whitespace-nowrap">
                  수정
                </span>
              </div>
            )}

            <div className="relative group">
              <MdDeleteForever
                onClick={handleDeleteClick}
                className="cursor-pointer text-lg text-gray-600 hover:text-red-600 hover:scale-115 transition-transform duration-200 ml-auto"
              />
              <span className="absolute bottom-full left-1/12 -translate-x-1/2 mb-1.5 px-1 py-1 text-xs font-semibold text-white bg-[#594437] rounded-md shadow-[0px_0px_8px_2px_rgba(89,68,55,0.6)] opacity-0 scale-90 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300 ease-out pointer-events-none whitespace-nowrap">
                삭제
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        confirmText={"삭제"}
        classes={"bg-red-500 hover:bg-red-600"}
        title={
          isRecycleBin
            ? "노트를 영구 삭제할까요?"
            : "노트를 휴지통으로 이동할까요?"
        }
        message={
          isRecycleBin
            ? "이 작업은 되돌릴 수 없습니다. 노트를 영구적으로 삭제하시겠습니까?"
            : "이 노트를 휴지통으로 이동하시겠습니까?"
        }
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
      />

      {/* Restore Confirmation */}
      {isRecycleBin && (
        <ConfirmModal
          confirmText={"복원"}
          classes={"bg-blue-500 hover:bg-blue-600"}
          isOpen={showRestoreConfirm}
          title={"노트를 복원할까요?"}
          message={"휴지통에서 이 노트를 복원하시겠습니까?"}
          onCancel={() => setShowRestoreConfirm(false)}
          onConfirm={handleConfirmRestore}
        />
      )}

      {/* PIN prompt for locked notes */}
      {showPinPrompt && (
        <PinModal
          onSuccess={handlePinSuccess}
          onCancel={(e) => {
            e?.stopPropagation?.();
            setShowPinPrompt(false);
          }}
        />
      )}
    </>
  );
}

export default NoteCard;
