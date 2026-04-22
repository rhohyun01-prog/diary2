"use client";

import { useState, useEffect } from "react";
import { analyzeDiaryContent } from "./actions";

const emojis = [
  { id: "happy", icon: "😊", label: "기쁨" },
  { id: "sad", icon: "😢", label: "슬픔" },
  { id: "angry", icon: "😡", label: "분노" },
  { id: "surprised", icon: "😲", label: "놀람" },
  { id: "calm", icon: "😌", label: "평온" }
];

export default function Home() {
  const [diaryText, setDiaryText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState("");
  const [analysisTitle, setAnalysisTitle] = useState("");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [diaryList, setDiaryList] = useState<{datetime: string, diary: string}[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);

  const [dateString, setDateString] = useState("");
  const [dayString, setDayString] = useState("");
  const [timeString, setTimeString] = useState("");

  const handleOpenList = async () => {
    setIsModalOpen(true);
    setIsLoadingList(true);
    try {
      const url = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
      if (url) {
        const res = await fetch(url);
        const json = await res.json();
        if (json.result === 'success') {
          setDiaryList(json.data);
        }
      }
    } catch(e) {
      console.error("fetch list error", e);
    } finally {
      setIsLoadingList(false);
    }
  };

  const loadDiary = (entry: {datetime: string, diary: string}) => {
    setDiaryText(entry.diary);
    setSelectedEmoji(null);
    setAnalysisResult("");
    setAnalysisTitle("");
    setIsModalOpen(false);

    const d = new Date(entry.datetime);
    if (!isNaN(d.getTime())) {
      setDateString(`${d.getMonth() + 1}월 ${d.getDate()}일`);
      const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
      setDayString(days[d.getDay()]);
      let hours = d.getHours();
      const ampm = hours >= 12 ? '오후' : '오전';
      hours = hours % 12;
      hours = hours ? hours : 12; 
      setTimeString(`${ampm} ${hours}:${d.getMinutes().toString().padStart(2, '0')}`);
    } else {
      setDateString(entry.datetime);
      setDayString("");
      setTimeString("");
    }
  };

  useEffect(() => {
    const today = new Date();
    setDateString(`${today.getMonth() + 1}월 ${today.getDate()}일`);
    const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    setDayString(days[today.getDay()]);
    let hours = today.getHours();
    const ampm = hours >= 12 ? '오후' : '오전';
    hours = hours % 12;
    hours = hours ? hours : 12; 
    setTimeString(`${ampm} ${hours}:${today.getMinutes().toString().padStart(2, '0')}`);
  }, []);

  const handleAnalyze = async () => {
    if (!diaryText.trim()) return;
    
    setIsAnalyzing(true);
    setSelectedEmoji(null);
    setAnalysisResult("");
    setAnalysisTitle("");
    
    try {
      // 1. Google Sheets에 작성 일시와 일기 내용 저장 (비동기로 진행하여 UI를 블로킹하지 않음)
      const now = new Date();
      const currentDatetime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      
      const scriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
      if (scriptUrl) {
        // Apps Script는 JSON 바디에 대해 text/plain을 사용할 때 CORS 충돌 없이 처리할 수 있습니다.
        fetch(scriptUrl, {
          method: "POST",
          headers: {
             "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify({
            datetime: currentDatetime,
            diary: diaryText,
          }),
        }).catch(err => console.error("Sheet save error:", err));
      }

      // 2. AI 분석 진행
      const result = await analyzeDiaryContent(diaryText);
      if (result.success && result.emotion && result.analysis) {
        setSelectedEmoji(result.emotion);
        setAnalysisResult(result.analysis);
        setAnalysisTitle(result.title || "");
      } else {
        setAnalysisResult(result.error || "분석 중 오류가 발생했습니다.");
      }
    } catch (error) {
      setAnalysisResult("분석 서버와 통신 중 문제가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F7] text-slate-900 font-sans p-4 sm:p-8 flex justify-center pb-24">
      <main className="w-full max-w-3xl flex flex-col gap-6 pt-10">
        
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <h1 className="text-4xl sm:text-5xl font-black text-[#1C2647] tracking-tight">{dateString || "4월 9일"}</h1>
            <p className="text-sm font-semibold text-slate-400 mt-2">{dayString || "오늘"} &bull; {timeString || "00:00"}</p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <button onClick={handleOpenList} className="flex items-center gap-2 bg-white text-slate-600 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full font-bold shadow-sm hover:shadow-md transition text-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
              일기 목록
            </button>
            <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight mt-6">오늘의 일기 회고</h2>
          </div>
        </div>

        {/* Diary Card */}
        <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sm flex flex-col min-h-[400px] sm:min-h-[500px] relative mt-2">
          <textarea
             className="flex-1 w-full resize-none outline-none text-slate-700 text-lg placeholder:text-slate-200 bg-transparent leading-relaxed"
             placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
             value={diaryText}
             onChange={(e) => setDiaryText(e.target.value)}
          />
          
          <div className="absolute bottom-6 right-6">
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing || !diaryText.trim()}
              className="bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:bg-slate-300 disabled:text-slate-100 text-white px-6 py-3.5 rounded-2xl font-bold flex items-center gap-2.5 transition-all shadow-md hover:shadow-lg disabled:shadow-none"
            >
              {isAnalyzing ? (
                <span className="inline-block w-5 h-5 border-[2.5px] border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
              )}
              AI 분석하기
            </button>
          </div>
        </div>

        {/* AI Generated Title */}
        {analysisTitle && (
          <div className="bg-[#8B5CF6] rounded-[24px] px-8 py-5 mt-4 shadow-sm flex items-center justify-center text-center animate-in fade-in slide-in-from-top-4 duration-700">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-3">
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M11 2h2v4h-2zm0 16h2v4h-2zm9-9h4v2h-4zM2 9h4v2H2zm16.5-6.1L20 4.3 17.2 7.1l-1.4-1.4zM5.4 18.6l1.4-1.4 2.8 2.8-1.4 1.4zm14.6 0-2.8-2.8-1.4 1.4 2.8 2.8zM5.4 5.4 8.2 8.2 6.8 9.6 4 6.8zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>
               {analysisTitle}
            </h2>
          </div>
        )}

        {/* Emotion Emoji Area */}
        <div className="bg-white rounded-[40px] px-6 py-8 sm:px-10 sm:py-10 shadow-sm flex items-center justify-between sm:justify-center sm:gap-12 mt-2 transition-all duration-500">
          {emojis.map(emoji => {
            const isSelected = selectedEmoji === emoji.id;
            const styleClass = !selectedEmoji 
              ? 'opacity-60 grayscale bg-[#F8F9FA]' 
              : (isSelected ? 'opacity-100 scale-[1.15] bg-[#F1EEFF] shadow-inner' : 'opacity-20 grayscale bg-[#F8F9FA]');
            
            return (
              <div 
                key={emoji.id} 
                className={`w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-3xl sm:rounded-[32px] transition-all duration-700 ease-out ${styleClass}`}
              >
                <span className="text-3xl sm:text-4xl drop-shadow-sm">{emoji.icon}</span>
              </div>
            )
          })}
        </div>
        
        {/* AI Analysis Result */}
        {analysisResult && (
           <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sm flex flex-col gap-4 animate-in fade-in slide-in-from-top-4 duration-700 mt-2">
             <h3 className="font-bold text-[#8B5CF6] flex items-center gap-2 text-lg">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M22 12h-2"/><path d="m19.07 19.07-1.41-1.41"/><path d="M12 22v-2"/><path d="m4.93 19.07 1.41-1.41"/><path d="M2 12h2"/><path d="m4.93 4.93 1.41 1.41"/></svg>
               AI 감성 분석 결과
             </h3>
             <p className="text-slate-700 leading-relaxed text-[1.1rem]">
               {analysisResult}
             </p>
           </div>
        )}

      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-md p-6 sm:p-8 flex flex-col max-h-[80vh] shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">지난 일기 목록</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors bg-slate-100 p-2 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
               {isLoadingList ? (
                 <div className="flex justify-center py-10">
                   <span className="inline-block w-8 h-8 border-[3px] border-slate-200 border-t-[#8B5CF6] rounded-full animate-spin"></span>
                 </div>
               ) : diaryList.length === 0 ? (
                 <div className="flex justify-center py-10 text-slate-500 font-medium">저장된 일기가 없습니다.</div>
               ) : (
                 diaryList.map((entry, idx) => (
                   <button 
                     key={idx} 
                     onClick={() => loadDiary(entry)}
                     className="w-full text-left p-4 rounded-2xl bg-[#F8F9FA] hover:bg-[#F1EEFF] transition-colors group flex flex-col gap-1 border border-transparent hover:border-[#8B5CF6]/30"
                   >
                     <span className="font-bold text-slate-700 group-hover:text-[#8B5CF6] transition-colors">{entry.datetime}</span>
                     <span className="text-sm text-slate-500 line-clamp-1">{entry.diary}</span>
                   </button>
                 ))
               )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
