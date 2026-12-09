import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { LuSun, LuMoon, LuCheck, LuLink, LuCalendarDays } from "react-icons/lu";
import { FcGoogle } from "react-icons/fc";
import {
  GoogleCalendarProvider,
  useGoogleCalendar,
} from "./Context/GoogleCalendarContext";
import NoteApp from "./Components/Notes/NoteApp";
import TodosApp from "./Components/Todos/TodosApp";
import { ThemeProvider, useTheme } from "./Context/ThemeContext";
import "./App.css";
import HeaderLogo from "./Components/HeaderLogo";

const TABS = [
  { id: "notes", label: "노트", color: "#594437" },
  { id: "todos", label: "할 일", color: "#254F3C" },
];

function AppShell() {
  const [activeTab, setActiveTab] = useState("notes");
  const { theme, toggleTheme } = useTheme();
  const { googleConnected, connect } = useGoogleCalendar();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // 메뉴 바깥을 누르거나 Esc를 누르면 닫기
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const handleConnect = () => {
    setMenuOpen(false);
    connect();
  };

  const openCalendar = () => {
    setMenuOpen(false);
    window.open("https://calendar.google.com", "_blank", "noopener,noreferrer");
  };

  const activeColor = TABS.find((t) => t.id === activeTab).color;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7FB] dark:bg-[#0B0B10] transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-[#15151d]/80 backdrop-blur-md border-b border-black/5 dark:border-white/10 transition-colors duration-300">
        <div className="flex items-center justify-between px-4 sm:px-6 h-16 max-w-6xl mx-auto w-full">
          {/* Logo mark */}
          <HeaderLogo activeTab={activeTab} />
          {/* Segmented tab switcher */}
          <nav
            aria-label="Switch view"
            className="relative flex items-center bg-gray-100/50 rounded-full p-1 gap-2 dark:bg-white/10"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  aria-pressed={isActive}
                  className={`relative h-9 px-5 sm:px-7 rounded-full text-sm font-medium cursor-pointer
                    transition-colors duration-300 ease-out
                   focus-visible:outline-offset-2 focus-visible:outline-stone-700
                    ${isActive ? "text-white" : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="tab-pill"
                      className="absolute inset-0 rounded-full -z-10"
                      style={{ background: tab.color }}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right side: theme toggle + profile placeholder */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 border border-black/5 dark:border-white/10
                flex items-center justify-center text-gray-500 dark:text-gray-300 cursor-pointer
                hover:text-gray-900 dark:hover:text-white transition-colors duration-300
                 focus-visible:outline-offset-2 focus-visible:outline-stone-400"
            >
              {theme === "dark" ? (
                <LuSun className="text-sm" />
              ) : (
                <LuMoon className="text-sm" />
              )}
            </button>
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                title="Google Calendar"
                aria-label="Google Calendar menu"
                className="relative w-10 h-10 rounded-full bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 flex items-center justify-center hover:scale-110 transition-all duration-300 cursor-pointer"
              >
                <FcGoogle className="text-xl" />
                {googleConnected && (
                  <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-[#386B50] border-2 border-white dark:border-[#15151d]" />
                )}
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="animate-fadeSideIn absolute right-0 top-12 w-60 p-1.5 rounded-lg z-40 bg-white dark:bg-[#25252f] border border-gray-200 dark:border-white/10 shadow-[0px_4px_12px_rgba(0,0,0,0.3)]"
                >
                  <button
                    role="menuitem"
                    onClick={handleConnect}
                    disabled={googleConnected}
                    className="w-full text-left text-sm font-semibold flex items-center gap-2 h-10 px-2 rounded-md text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-white/10 disabled:cursor-default disabled:hover:bg-transparent transition-all duration-200 cursor-pointer"
                  >
                    {googleConnected ? (
                      <>
                        <LuCheck className="text-[#386B50] dark:text-[#A9BDAA]" />{" "}
                        Google Calendar connected
                      </>
                    ) : (
                      <>
                        <LuLink /> Connect Google Calendar
                      </>
                    )}
                  </button>

                  <button
                    role="menuitem"
                    onClick={openCalendar}
                    className="w-full text-left text-sm font-semibold flex items-center gap-2 h-10 px-2 rounded-md text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-white/10 transition-all duration-200 cursor-pointer"
                  >
                    <LuCalendarDays /> Open Google Calendar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1">
        {activeTab === "notes" ? <NoteApp /> : <TodosApp />}
      </main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <GoogleCalendarProvider>
        <AppShell />
      </GoogleCalendarProvider>
    </ThemeProvider>
  );
}

export default App;
