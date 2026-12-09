import { LuNotebook } from "react-icons/lu";
import { TiLockClosed } from "react-icons/ti";
import { SiPinboard } from "react-icons/si";
import { HiOutlineTrash } from "react-icons/hi2";
import { useState } from "react";
import { FaGithubSquare, FaInstagramSquare } from "react-icons/fa";

function NoteSideBar({ isOpen, onSelectFolder, notes }) {
    const [activeFolder, setActiveFolder] = useState("All Notes");

    const allNotesCount = notes.filter(note => !note.isDeleted).length;
    const pinnedNotesCount = notes.filter(note => note.isPinned && !note.isDeleted).length;
    const lockedNotesCount = notes.filter(note => note.isLocked && !note.isDeleted).length;
    const recycleBinCount = notes.filter(note => note.isDeleted).length;

    const keys = [
        { id: 1, label: '전체 노트', icon: <LuNotebook />, count: allNotesCount },
        { id: 2, label: '고정된 노트', icon: <SiPinboard className="transform scale-x-[-1]" />, count: pinnedNotesCount },
        { id: 3, label: '잠긴 노트', icon: <TiLockClosed className="text-xl" />, count: lockedNotesCount },
        { id: 4, label: '휴지통', icon: <HiOutlineTrash />, count: recycleBinCount },
    ];


    const displayFolder = (label, icon) => (e) => {
        e.stopPropagation();
        setActiveFolder(label);
        onSelectFolder(label, icon);
    };

    return (
        <div
            className={`absolute lg:static top-0 left-0 h-[95vh] max-[500px]:h-[94vh] w-[65%] sm:w-[50%] md:w-[40%] lg:w-[20%]
            bg-[#594437] text-white rounded-tl-md rounded-bl-md py-4 px-3 overflow-hidden shadow-lg
            transform transition-transform duration-500 ease-in-out z-10
             max-lg:rounded-tl-none max-lg:rounded-bl-none max-lg:rounded-tr-md max-lg:rounded-br-md
            ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}

        >

            {/* Glowing dots */}
            <div className="flex gap-4.5 absolute right-5" >
                <div className="bg-red-600 w-0.5 h-0.5 rounded-full shadow-[0px_0px_6px_4px_rgba(255,0,0,1)]"></div>
                <div className="bg-green-400 w-0.5 h-0.5 rounded-full shadow-[0px_0px_6px_4px_rgba(0,255,0,1)]"></div>
                <div className="bg-blue-800 w-0.5 h-0.5 rounded-full shadow-[0px_0px_6px_4px_rgba(0,0,255,1)]"></div>
            </div >

            {/* Sidebar menu */}
            <div className="flex flex-col justify-between h-[90%] mt-15">
                <ul>
                    {
                        keys.map(({ label, icon, count }) => {
                            const isActive = label === activeFolder;
                            return (
                                <li
                                    key={label}
                                    onClick={displayFolder(label, icon)}
                                    className={`mb-2 p-3 flex items-center justify-between rounded cursor-pointer
                            transition-colors duration-300 ${isActive ? "bg-[#785F4B]" : "hover:bg-[#785F4B]"}`}
                                >
                                    <span className="flex items-center gap-2">{icon} {label}</span>
                                    <span className="text-xs font-semibold">{count}</span>
                                </li>
                            );
                        })
                    }
                </ul >

                {/* Footer links */}
                < ul className=" max-[550px]:bottom-5 w-full border-t border-white/30" >
                    <li className="flex gap-6 max-[550px]:gap-6 pb-3 pt-3 justify-center">
                        <a href="https://github.com/22500178-stack" target="_blank" rel="noopener noreferrer"><FaGithubSquare className="hover:text-[#222] rounded max-[550px]:text-xl hover:scale-130 duration-150" /></a>
                        <a href="https://www.instagram.com/gwoni___" target="_blank" rel="noopener noreferrer"><FaInstagramSquare className="hover:text-[#e1306c] hover:bg-white rounded max-[550px]:text-xl hover:scale-130 duration-150" /></a>
                        <a href="https://github.com/Ena0712" target="_blank" rel="noopener noreferrer"><FaGithubSquare className="hover:text-[#222] rounded max-[550px]:text-xl hover:scale-130 duration-150" /></a>
                        <a href="https://www.instagram.com/ena_eeollugg" target="_blank" rel="noopener noreferrer"><FaInstagramSquare className="hover:text-[#e1306c] hover:bg-white rounded max-[550px]:text-xl hover:scale-130 duration-150" /></a>
                    </li>
                </ul >

            </div>

        </div >
    );
}

export default NoteSideBar;
