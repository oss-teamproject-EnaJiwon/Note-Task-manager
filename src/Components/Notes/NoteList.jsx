import { UseNote } from "../../Context/NotesContext";
import NoteCard from "./NoteCard";
import { LuInbox, LuNotebookPen } from "react-icons/lu";

function NoteList({ activeFolder, searchInput }) {
    const { notes, openForm } = UseNote();

    const filteredNotes = notes.filter(note => {
        const matchSearch = note.title?.toLocaleLowerCase().includes(searchInput.toLocaleLowerCase()) ||
            note.content?.toLocaleLowerCase().includes(searchInput.toLocaleLowerCase());

        if (activeFolder === "전체 노트") return !note.isDeleted && matchSearch;
        if (activeFolder === "고정된 노트") return note.isPinned && !note.isDeleted && matchSearch;
        if (activeFolder === "잠긴 노트") return note.isLocked && !note.isDeleted && matchSearch;
        if (activeFolder === "휴지통") return note.isDeleted && matchSearch;

        return !note.isDeleted && matchSearch;
    })
    .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

    if (filteredNotes.length === 0) {
        const hasAnyNotesAtAll = notes.length > 0;
        const isSearching = searchInput.trim().length > 0;

        // Case 1: Genuinely brand-new user — nothing created yet anywhere.
        // This is the one moment worth a real onboarding push.
        if (!hasAnyNotesAtAll && activeFolder === "전체 노트" && !isSearching) {
            return (
                <div className="w-full flex flex-col items-center justify-center h-[60vh] text-gray-600 animate-fadeIn px-4">
                    <NoteIllustration />
                    <p className="font-semibold text-lg text-gray-800 mt-4">여기에 노트가 저장됩니다.</p>
                    <p className="text-sm text-gray-400 mt-1 text-center max-w-[260px]">
                        아이디어, 목록, 기억해 둘 내용을 자유롭게 적어보세요. 아직 작성된 노트가 없어요.
                    </p>
                    <button
                        onClick={() => openForm(null)}
                        className="mt-5 flex items-center gap-2 bg-[#594437] hover:bg-[#785F4B] text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
                    >
                        <LuNotebookPen className="text-base" />
                        첫 노트 작성하기
                    </button>
                    <p className="text-xs text-gray-400 mt-3">또는 <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-600 font-mono">N</kbd></p>
                </div>
            );
        }

        // Case 2: Searching within a folder and nothing matches.
        if (isSearching) {
            return (
                <div className="w-full flex flex-col items-center justify-center h-[60vh] text-gray-600 animate-fadeIn px-4">
                    <LuInbox className="text-6xl mb-3 text-gray-400" />
                    <p className="font-semibold text-lg text-gray-800">"{searchInput}"에 대한 검색 결과가 없습니다.</p>
                    <p className="text-sm text-gray-400 mt-1 text-center max-w-[260px]">
                        다른 검색어로 찾거나 다른 폴더를 확인해 보세요.
                    </p>
                </div>
            );
        }

        // Case 3: A specific folder/filter (Pinned, Locked, Recycle Bin) is just empty.
        const folderMessages = {
            "고정된 노트": "중요한 노트의 핀 아이콘을 눌러 여기에 고정해 보세요.",
            "잠긴 노트": "노트의 자물쇠 아이콘을 눌러 잠그면 여기에 표시됩니다.",
            "휴지통": "삭제된 노트는 영구 삭제되기 전까지 이곳에 보관됩니다.",
        };

        return (
            <div className="w-full flex flex-col items-center justify-center h-[60vh] text-gray-600 animate-fadeIn px-4">
                <LuInbox className="text-6xl mb-3 text-gray-400" />
                <p className="font-semibold text-lg text-gray-800">{activeFolder}에 항목이 없습니다</p>
                <p className="text-sm text-gray-400 mt-1 text-center max-w-[260px]">
                    {folderMessages[activeFolder] || "새 노트를 작성하거나 휴지통에서 복원해 보세요."}
                </p>
            </div>
        );
    }

    return (

        <div key={activeFolder}
            className="w-full grid grid-cols-3 max-md:grid-cols-3 max-lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-2.5 p-2  max-[500px]:p-2 max-[500px]:gap-3 overflow-y-auto rounded-md animate-fadeIn scrollbar-hide">
                
            {filteredNotes.map(note => (
                <NoteCard
                    key={note.id}
                    note={note}
                    isRecycleBin={activeFolder === "휴지통"}
                />
            ))}

        </div>

    );
}

// Small inline illustration — no external image asset needed, matches brand color
function NoteIllustration() {
    return (
        <svg width="120" height="100" viewBox="0 0 120 100" fill="none">
            <rect x="22" y="10" width="60" height="76" rx="6" fill="#E9DDCC" />
            <rect x="34" y="4" width="60" height="76" rx="6" fill="#D4BFA5" fillOpacity="0.15" />
            <rect x="34" y="4" width="60" height="76" rx="6" stroke="#A68B70" strokeOpacity="0.3" />
            <line x1="44" y1="22" x2="84" y2="22" stroke="#785F4B" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.5" />
            <line x1="44" y1="34" x2="84" y2="34" stroke="#A68B70" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.35" />
            <line x1="44" y1="46" x2="70" y2="46" stroke="#A68B70" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.35" />
            <circle cx="96" cy="66" r="14" fill="#594437" />
            <path d="M90 66l4 4 8-8" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export default NoteList;