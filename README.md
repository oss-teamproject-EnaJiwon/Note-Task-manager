

이지독스 — Notes & Task Manager


Overview

이지 독스는 노트 관리와 업무 관리 페이지가 분리되어있으며 노트와 업무의 생성, 수정, 휴지통, 삭제, 핀, 완료, 필터 페이지 등의 기능을 제공합니다.
또한 구글 계정 연동을 통해 해당 마감일자에 업무를 스케쥴링하여 구글 캘린더를 통해 확인할 수있다는 차별점을 갑니다.


Features

Notes

* Full CRUD — create, edit, delete, instantly reflected
* Pin/unpin for quick access by icon
* Soft delete → Recycle Bin, with restore or permanent delete
* Debounced search across title and content
* Folder-style filtering — All, Pinned, Locked, Recycle Bin
* Export any note to PDF

Tasks

* Create, complete, and track tasks with timestamps
* Pin/unpin for priority by icon
* Soft delete / restore / permanent delete
* Filter and search across all folders
* One-click completion toggle from the task card
* Export any task to PDF
* Deadline
* Task category
* Google Calendar connection

PIN-Protected Locking

* 노트든 할 일이든 잠글 수 있습니다. 잠그는 데는 PIN이 필요 없고, 잠긴 항목을 볼 때만 PIN이 필요합니다.
* 처음 설정할 때 직접 PIN을 만들도록 안내합니다(기본값으로 하드코딩된 PIN 없음).
* "PIN을 잊으셨나요?" 복구 흐름: PIN을 초기화하고 새 PIN을 설정할 수 있습니다.
* 잠긴 항목은 잠금을 해제하기 전까지 그리드에서 흐릿하게(블러 처리되어) 표시됩니다.

Interface

* 애니메이션이 적용된 분할형 탭 전환기(노트 ⇄ 할 일)를 갖춘 커스텀 앱 셸. 활성 상태의 알약(pill) 모양이 슬라이드하며 색상이 변하는 효과는 Framer Motion의 공유 레이아웃 애니메이션으로 구현했습니다.
* 다크 모드: 수동 토글 방식이며 세션이 바뀌어도 유지되고, 처음 방문 시에는 라이트 모드가 기본값입니다.
* 세심하게 설계한 빈 화면 상태: 처음 사용하는 사용자를 위한 실제 온보딩 화면, 그리고 "검색 결과 없음"과 "빈 폴더"를 구분한 별도 안내 문구
* 모바일부터 데스크톱까지 완전 반응형
* 모달은 React Portal을 통해 렌더링되므로, 애니메이션이 적용된 부모 요소와 상관없이 항상 뷰포트 전체를 안정적으로 덮습니다.

Keyboard Shortcuts

* N: 새 노트/할 일 만들기
* /: 검색창으로 이동
* Esc: 열려 있는 폼이나 모달 닫기
* (Ctrl+N은 일부러 쓰지 않았습니다. 이 조합은 브라우저가 예약한 단축키라 웹페이지에서 가로챌 수 없기 때문에, 입력 중에는 무시되는 일반 글자 키를 사용하는 것이 표준적인 우회 방법입니다.)

Reliability

* 앱 전역 에러 바운더리: 예기치 않은 렌더링 오류가 발생해도 빈 흰 화면 대신 친절한 복구 화면을 보여줍니다.
* 모든 삭제성 작업에 소프트 삭제 우선 설계를 적용해, 클릭 한 번으로 영구 삭제되는 일이 없습니다.

Date Handling

* 노트와 할 일 모두에서 일관되게 사용하는 중앙화된 날짜 포맷 유틸리티
* 짧은 형식(2025년 10월 16일 / 16 Oct 2025)과 전체 날짜·시간 형식 지원
* 브라우저 간 일관성을 위해 타임스탬프를 ISO 문자열로 저장

API

* 구글 클라우드 API를 이용해 생성한 업무를 연동한 계정의 구글 캘린더에서 확인할 수 있습니다.

사용한 CSS Framework 또는 UI Component Library

* Tailwind CSS: 유틸리티 기반 CSS 프레임워크를 활용해 베이지·브라운·딥 그린 우드 톤 테마, 다크 모드, 카테고리 뱃지 및 완료 업무 색상 구분 등 일관된 반응형 UI를 빠르게 구현하였습니다.
* 커스텀 UI 컴포넌트: 별도 외부 UI 라이브러리 없이 기존 오픈소스 구조를 확장하여 모달(PinModal, ConfirmModal), 검색바(SearchBar), 카드 및 상세 열람 뷰 등 서비스에 최적화된 자체 UI 컴포넌트를 구축하였습니다.


Tech Stack

Technology	Usage
React	Functional components + Hooks + Context API
Tailwind CSS v4	Utility-first styling, dark mode via class strategy
Framer Motion	Shared-layout tab animation, modal transitions
Vite	Build tool & dev server
React Icons	Icon system
jsPDF	Client-side PDF export
LocalStorage	Offline-first data persistence
Google Cloud Api	Connect tasks with google calendar

Project Structure

App.jsx (최상위 쉘: 탭 전환, 테마 및 Google Calendar 연동 버튼)
 ├── Notes/ (노트 도메인)
 │    ├── NoteApp / NoteSideBar ─ 노트 메인 레이아웃 및 폴더 메뉴 제어
 │    ├── NoteList / NoteCard   ─ 핀 우선 정렬 목록 및 카드 내 즉시 핀·잠금 해제
 │    └── NoteForm / NoteDetails─ 노트 생성·수정 및 잘림 없는 전체 본문 열람
 ├── Todos/ (할 일 도메인)
 │    ├── TodosApp / TodosSidebar ─ 할 일 메인 레이아웃, 카테고리 필터 및 상태 메뉴
 │    ├── TodosList / TodosCard   ─ 다중 필터링 목록 및 마감일·카테고리 뱃지·완료 색상 표시
 │    └── TodosForm / TodosDetails─ 제목·세부사항 분리 입력, 마감일 선택 및 전체 내용 열람
 └── Common/ (공용 모달 및 검색)
      ├── SearchBar               ─ 실시간 키워드 검색 필터링
      └── PinModal / ConfirmModal ─ 휴지통·잠금 항목 PIN 인증 및 삭제 재확인



설치방법

요구사항

* Node.js (v18+)
* npm or yarn

Installation

# Clone the repository
git clone https://github.com/eclipse-dev3/Note-Task-manager

# Navigate into the project
cd Note-Task-manager

# Install dependencies
npm install

# Start the development server
npm run dev

Open http://localhost:5173 in your browser.

Build & Deploy

# Create a production build
npm run build

# Deploy the dist/ folder to any static host — Vercel, Netlify, GitHub Pages


Usage Notes

* 로컬 전용 데이터: 모든 데이터는 브라우저의 LocalStorage에 저장되며, 사이트 데이터를 삭제하면 모든 노트와 할 일이 사라집니다. 현재 내보내기/백업 기능이 없으며, 이는 버그가 아니라 알려진 제한 사항입니다.
* PIN 잠금은 암호화가 아닌 UX 기능입니다. 잠긴 콘텐츠는 블러 처리되고 LocalStorage에 저장된 PIN으로 접근이 제한되지만, 민감한 데이터를 보호하려는 것이 아니라 가볍게 훑어보는 것을 막기 위한 용도입니다. 실제 보안이 필요하다면 서버 측 처리가 필요합니다.
* 인증 및 클라우드 동기화 없음: 이 앱은 의도적으로 개인용 클라이언트 측 도구로 만들었습니다.

License
원본 프로젝트 : 
Ownodocs Gourav Kumar
URL: https://note-task-manager-l4cg.vercel.app
MIT License — free to use, modify, and distribute.

배포 URL
https://note-task-manager-l4cg.vercel.app

팀원 기여 
팀원	담당 기능	실제 개발 내용	GitHub 개발 근거
최이나	•항목 상태 제어 및 필터링 오류 수정
•공통 레이아웃 및 브랜딩 UI 구현
•외부 API 연동 및 데이터 구조화	•필터 페이지 오류 해결
•제목 세부사항 분리 
•잠금해제 아이콘
•완료업무 수정
•API 연동	•1번문제 오류수정 완료, 3번문제 기능 구현완료
•note와 task에서 아이콘으로 잠금기능과 task에서 완료한 업무 수정가능하도록 변경 
•API, 로고, 링크 아이콘, 프로필 아이콘 캘린더 버튼으로 변경
•로고 위치, 푸터 링크 아이콘
•파비콘, 타이틀
•파비콘 수정본
김지원	•할 일(Task) 핵심 속성 및 편의 기능 구현
•UI 스타일링 및 한국어 현지화(번역)
•버그 수정 및 형상 관리	•업무 마감 일자 생성
•업무 카테고리 분류
•핀기능 상단고정 오류 해결
•핀기능 아이콘
•CSS 및 번역	•카테고리 분류 기능과 마감일자 설정 기능 구현 완료
•CSS: 색상 변경 완료
•한국어 번역 및 핀 아이콘 기능과 핀 상단고정 오류 해결
•merge conflict 해결
•fix: 할 일 폼(TodosForm)의 잘못된 text 변수 참조로 인한 흰 화면 오류 수정
