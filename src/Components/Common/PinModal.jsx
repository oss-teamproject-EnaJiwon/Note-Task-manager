import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { TiLockClosed } from "react-icons/ti";
import { RiCloseFill } from "react-icons/ri";

// UX-level PIN gate — NOT real encryption/security. The PIN lives in
// localStorage under 'appPin'. Good enough to demo "locked notes"
// behavior; if this ever needs to be real security, that has to
// happen on a backend with proper hashing.

function PinModal({ onSuccess, onCancel }) {
    const existingPin = localStorage.getItem("appPin");
    const isFirstTimeSetup = !existingPin;

    // mode: 'create' (no PIN exists yet) | 'confirm' (re-type new PIN)
    // | 'unlock' (verify existing PIN) | 'reset' (forgot PIN flow)
    const [mode, setMode] = useState(isFirstTimeSetup ? "create" : "unlock");
    const [pin, setPin] = useState("");
    const [firstPin, setFirstPin] = useState("");
    const [error, setError] = useState("");

    const resetInput = () => setPin("");

    // Close on Escape, same as clicking the backdrop
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === "Escape") onCancel();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [onCancel]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (mode === "create") {
            if (pin.length < 4) {
                setError("PIN은 최소 4자리 이상이어야 합니다.");
                return;
            }
            setFirstPin(pin);
            setMode("confirm");
            resetInput();
            setError("");
            return;
        }

        if (mode === "confirm") {
            if (pin !== firstPin) {
                setError("PIN이 일치하지 않습니다. 다시 시도해 주세요.");
                setMode("create");
                setFirstPin("");
                resetInput();
                return;
            }
            localStorage.setItem("appPin", pin);
            onSuccess();
            return;
        }

        if (mode === "unlock") {
            if (pin === existingPin) {
                setError("");
                onSuccess();
            } else {
                setError("잘못된 PIN입니다. 다시 입력해 주세요.");
                resetInput();
            }
            return;
        }

        if (mode === "reset") {
            // No backend, so "forgot PIN" honestly can only mean:
            // clear the stored PIN and let the user set a fresh one.
            // This intentionally unlocks everything locked, since a
            // local-only PIN has no real recovery path otherwise.
            localStorage.removeItem("appPin");
            setMode("create");
            setFirstPin("");
            resetInput();
            setError("새 PIN을 설정할 수 있습니다. 기존 잠금은 해제되었습니다.");
        }
    };

    const titles = {
        create: "잠금용 PIN 번호 설정",
        confirm: "PIN 번호 다시 입력",
        unlock: "잠금 해제를 위해 PIN 입력",
        reset: "PIN 번호를 초기화할까요?",
    };


    return createPortal(
        <div
            className="fixed inset-0 top-0 left-0 w-screen h-screen bg-black/40 backdrop-blur-xs flex items-center justify-center z-[1000] animate-fadeIn"
            onClick={onCancel}
        >
            <form
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                className="relative bg-white dark:bg-[#1e1e26] rounded-xl shadow-2xl w-72 p-5 flex flex-col items-center gap-3"
            >
                <RiCloseFill
                    onClick={onCancel}
                    className="absolute top-2 right-2 text-2xl text-gray-500 dark:text-gray-400 hover:text-red-500 cursor-pointer transition-all"
                />

                <TiLockClosed className="text-3xl text-[#594437] dark:text-[#D4BFA5]" />
                <h3 className="text-md font-semibold text-gray-900 dark:text-gray-100 text-center">
                    {titles[mode]}
                </h3>

                {mode === "reset" ? (
                    <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        현재 PIN을 삭제하고 잠긴 항목을 모두 해제합니다. 바로 새 PIN을 설정할 수 있습니다.
                    </p>
                ) : (
                    <input
                        type="password"
                        inputMode="numeric"
                        autoFocus
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        placeholder="••••"
                        className="w-full text-center tracking-[0.5em] border border-gray-300 dark:border-gray-600 bg-transparent text-gray-900 dark:text-gray-100 rounded-md px-3 py-2 outline-none focus:border-[#785F4B] dark:focus:border-[#D4BFA5] transition-all"
                    />
                )}

                {error && <p className="text-xs text-red-500 dark:text-red-400 text-center">{error}</p>}

                <button
                    type="submit"
                    className="w-full bg-[#594437] hover:bg-[#785F4B] dark:bg-[#594437] dark:hover:bg-[#785F4B] text-white font-medium rounded-md px-4 py-2 transition-all cursor-pointer"
                >
                    {mode === "create" && "다음"}
                    {mode === "confirm" && "PIN 확인"}
                    {mode === "unlock" && "잠금 해제"}
                    {mode === "reset" && "초기화 및 새 PIN 설정"}

                </button>

                {mode === "unlock" && (
                    <button
                        type="button"
                        onClick={() => {
                            setMode("reset");
                            setError("");
                            resetInput();
                        }}
                        className="text-xs text-gray-400 dark:text-gray-500 hover:text-[#594437] dark:hover:text-[#D4BFA5] cursor-pointer transition-all"
                    >
                        PIN을 잊으셨나요?
                    </button>
                )}
            </form>
        </div>,
        document.body
    );
}

export default PinModal;