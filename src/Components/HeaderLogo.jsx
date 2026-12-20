const THEMES = {
  notes: {
    box: "#5A4436",
    accent: "text-[#7A5A45] dark:text-[#C9A084]",
    stroke: "#5A4436",
  },
  todos: {
    box: "#254F3C",
    accent: "text-[#254F3C] dark:text-[#6FBF98]",
    stroke: "#254F3C",
  },
};

function HeaderLogo({ activeTab }) {
  const t = THEMES[activeTab];
  const fade = { transition: "fill 0.5s ease, stroke 0.5s ease" };

  return (
    <div className="flex items-center gap-2.5 select-none shrink-0 ">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="shrink-0">
        {/* 바깥 사각형 */}
        <path
          d="M8 4.5 Q20 2.5 32 4.5 Q36.5 6 36 12 Q37.5 22 36 31 Q34 36.5 28 36 Q18 38 10 36 Q4 35 4.5 28 Q3 18 4.5 10 Q5 5.5 8 4.5Z"
          fill={t.box}
          style={fade}
        />
        {/* 크림색 종이 */}
        <path
          d="M12 10 Q20 9 28 10.5 Q29.5 20 28 29.5 Q20 31 12.5 29.5 Q11 20 12 10Z"
          fill="#F7F1E5"
        />
        {/* 탭에 따라 내용 교체 */}
        {activeTab === "notes" ? (
          <path
            d="M15.5 15.5 Q20 14.5 24.5 15.5 M15.5 20 Q20 19 24.5 20 M15.5 24.5 Q18 23.5 21 24.5"
            stroke={t.stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M14.5 20.5 Q17 22.5 18.5 25.5 Q21 18.5 26 14.5"
            stroke={t.stroke}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>

      <span
        className="relative text-[34px] font-bold leading-none text-[#1F1B18] dark:text-white max-[400px]:hidden"
        style={{
          fontFamily: "'Gaegu', 'Nanum Pen Script', cursive",
          transform: "rotate(-2deg)",
        }}
      >
        이지
        <span className={`relative transition-colors duration-500 ${t.accent}`}>
          독스
          <svg
            className="absolute left-0 -bottom-2 w-full h-2.5"
            viewBox="0 0 60 8"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M1 5 Q8 1 15 5 T30 4.5 T45 5 T59 3.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />제
          </svg>
        </span>
      </span>
    </div>
  );
}

export default HeaderLogo;