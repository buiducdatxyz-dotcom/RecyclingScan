import { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Zap, 
  Clock, 
  Flame, 
  ArrowRight,
  RotateCcw,
  Trophy,
  Award,
  ChevronRight,
  Leaf,
  Shuffle
} from 'lucide-react';
import { MaterialCategory, QuizQuestion } from '../types';
import { generateRandomizedQuiz } from '../data/quizData';
import { getMaterialCodeList } from '../data/recycleData';

interface MaterialDeepDiveModalProps {
  category: MaterialCategory;
  onClose: () => void;
  onNavigateToCamera?: () => void;
}

export const MaterialDeepDiveModal = ({
  category,
  onClose,
  onNavigateToCamera
}: MaterialDeepDiveModalProps) => {
  const [activeTab, setActiveTab] = useState<'lifecycle' | 'impact' | 'guide' | 'quiz'>('lifecycle');

  // Raw Quiz List from category definition
  const rawQuizList: QuizQuestion[] = useMemo(() => {
    return category.quizzes && category.quizzes.length > 0
      ? category.quizzes 
      : category.quiz 
        ? [{ id: 'q1', ...category.quiz }]
        : [];
  }, [category]);

  // Bộ câu hỏi ngẫu nhiên: đã xáo trộn cả thứ tự 10 câu lẫn thứ tự các đáp án A, B, C, D
  const [quizList, setQuizList] = useState<QuizQuestion[]>(() => generateRandomizedQuiz(rawQuizList));

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  // Khi người dùng đổi chủ đề, tạo ngay bộ đề đã xáo trộn mới
  useEffect(() => {
    setQuizList(generateRandomizedQuiz(rawQuizList));
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setIsAnswerSubmitted(false);
    setIsFinished(false);
  }, [category.id, rawQuizList]);

  // Check if badge is already earned in localStorage
  const badgeStorageKey = `recycle_badge_${category.id}`;
  const [hasEarnedBadge, setHasEarnedBadge] = useState<boolean>(() => {
    return localStorage.getItem(badgeStorageKey) === 'true';
  });

  const currentQuestion = quizList[currentQuestionIndex];

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswerSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex
    }));
    setIsAnswerSubmitted(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quizList.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setIsAnswerSubmitted(selectedAnswers[currentQuestionIndex + 1] !== undefined);
    } else {
      // Finished all 10 questions!
      setIsFinished(true);
      // Calculate score
      let correctCount = 0;
      quizList.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.answerIndex) {
          correctCount++;
        }
      });
      // If 10/10 correct -> Unlock badge!
      if (correctCount === quizList.length) {
        setHasEarnedBadge(true);
        localStorage.setItem(badgeStorageKey, 'true');
        // Also add to global earned badges list
        try {
          const raw = localStorage.getItem('recycle_all_earned_badges');
          const allBadges = raw ? JSON.parse(raw) : [];
          if (!allBadges.includes(category.id)) {
            allBadges.push(category.id);
            localStorage.setItem('recycle_all_earned_badges', JSON.stringify(allBadges));
          }
        } catch {}
      }
    }
  };

  // Làm lại bài thử thách: xáo trộn mới toàn bộ thứ tự câu hỏi và vị trí đáp án!
  const handleResetQuiz = () => {
    setQuizList(generateRandomizedQuiz(rawQuizList));
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setIsAnswerSubmitted(false);
    setIsFinished(false);
  };

  // Calculate current score
  const totalCorrect = quizList.reduce((acc, q, idx) => {
    return selectedAnswers[idx] === q.answerIndex ? acc + 1 : acc;
  }, 0);

  return (
    <div 
      className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-xs animate-in fade-in duration-200"
      id="modal-material-deepdive"
    >
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-emerald-100 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header with Category Banner */}
        <div className="relative h-44 sm:h-48 w-full shrink-0 overflow-hidden">
          <img
            src={category.bannerImage}
            alt={category.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-black/30" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white flex items-center justify-center transition border border-white/20 z-10"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Banner content */}
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[10px] font-extrabold leading-relaxed px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-950 inline-block">
                {getMaterialCodeList(category.materialType)}
              </span>
              {hasEarnedBadge && (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 flex items-center gap-1 shadow-xs animate-bounce">
                  <Award className="w-3 h-3" />
                  Đã đạt Huy hiệu
                </span>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-black drop-shadow">
              {category.title}
            </h3>
            <p className="text-xs text-emerald-100/90 line-clamp-1 mt-0.5">
              {category.description}
            </p>
          </div>
        </div>

        {/* Tab Navigation Chips */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-50 border-b border-neutral-200/80 overflow-x-auto no-scrollbar shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('lifecycle')}
            className={`text-xs px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition ${
              activeTab === 'lifecycle'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            🔄 Vòng đời tái chế
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('impact')}
            className={`text-xs px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition ${
              activeTab === 'impact'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            🌍 Tác động xanh
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`text-xs px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition ${
              activeTab === 'guide'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            📋 Bí kíp xử lý
          </button>
          {quizList.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`text-xs px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition flex items-center gap-1 ${
                activeTab === 'quiz'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              <span>🧠 Thử thách Quiz</span>
              <span className="text-[10px] bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full font-black">
                {quizList.length} câu
              </span>
            </button>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-neutral-800 flex-1">
          {/* TAB 1: VÒNG ĐỜI TÁI CHẾ (4 BƯỚC CÔNG NGHỆ) */}
          {activeTab === 'lifecycle' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="bg-emerald-50/80 p-3 rounded-2xl border border-emerald-200/80">
                <h4 className="text-xs font-black uppercase text-emerald-900 tracking-wide flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  Quy trình tuần hoàn khép kín (Circular Economy)
                </h4>
                <p className="text-xs text-emerald-800/90 mt-1 leading-relaxed">
                  Tìm hiểu cách nguyên liệu được thu gom, phân loại và tái sinh thành các sản phẩm có ích tiếp theo.
                </p>
              </div>

              <div className="space-y-3 relative before:absolute before:inset-y-3 before:left-4 before:w-0.5 before:bg-emerald-200">
                {category.lifecycle?.map((step) => (
                  <div key={step.step} className="relative flex items-start gap-3 pl-1">
                    <div className="w-7 h-7 rounded-full bg-emerald-800 text-white font-extrabold text-xs flex items-center justify-center shrink-0 ring-4 ring-white shadow-xs z-10">
                      {step.step}
                    </div>
                    <div className="bg-neutral-50 hover:bg-emerald-50/50 p-3 rounded-2xl border border-neutral-200/90 flex-1 transition">
                      <h5 className="text-xs font-bold text-emerald-950">
                        {step.title}
                      </h5>
                      <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Ứng dụng tái sinh sáng tạo */}
              {category.creativeUses && (
                <div className="mt-4 p-3.5 bg-gradient-to-br from-emerald-900 to-green-950 text-white rounded-2xl shadow-sm space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block">
                    ✨ Ứng dụng tái chế đáng kinh ngạc
                  </span>
                  <ul className="space-y-1.5 text-xs text-emerald-100">
                    {category.creativeUses.map((use, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TÁC ĐỘNG MÔI TRƯỜNG & CHỈ SỐ XANH */}
          {activeTab === 'impact' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col items-center text-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mb-1.5">
                    <Zap className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-neutral-500 uppercase">Tiết kiệm năng lượng</span>
                  <p className="text-xs font-extrabold text-emerald-950 mt-1">
                    {category.ecoStats?.energySaved || 'Tiết kiệm đến 70% điện năng'}
                  </p>
                </div>

                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex flex-col items-center text-center">
                  <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mb-1.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-neutral-500 uppercase">Thời gian phân hủy</span>
                  <p className="text-xs font-extrabold text-amber-950 mt-1">
                    {category.ecoStats?.decomposeYears || 'Hàng trăm năm ngoài biển'}
                  </p>
                </div>

                <div className="p-3 bg-teal-50 rounded-2xl border border-teal-200 flex flex-col items-center text-center">
                  <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center mb-1.5">
                    <Flame className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-neutral-500 uppercase">Cắt giảm khí nhà kính</span>
                  <p className="text-xs font-extrabold text-teal-950 mt-1">
                    {category.ecoStats?.co2Reduction || 'Giảm đáng kể CO2'}
                  </p>
                </div>
              </div>

              <div className="bg-[#f0fdf4] p-4 rounded-2xl border border-emerald-200 space-y-2 text-xs text-emerald-950">
                <h5 className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-emerald-700" />
                  Tại sao phân loại {category.title.toLowerCase()} lại cấp bách?
                </h5>
                <p className="leading-relaxed">
                  Khi rác thải bị vứt lẫn lộn vào bãi rác chôn lấp, chúng ta lãng phí vĩnh viễn nguồn nguyên liệu quý và phát thải khí metan làm trái đất nóng lên. Tái chế chuẩn giúp khép kín vòng lặp tài nguyên và giữ hành tinh xanh sạch.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: BÍ KÍP XỬ LÝ CHUẨN (DOS & DON'TS) */}
          {activeTab === 'guide' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              {/* Việc nên làm */}
              <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200 space-y-2">
                <h5 className="text-xs font-black text-emerald-900 flex items-center gap-1.5 uppercase tracking-wide">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Nên làm (Best Practices)
                </h5>
                <ul className="space-y-1.5 text-xs text-emerald-950">
                  {category.dos?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sai lầm cần tránh */}
              <div className="bg-rose-50/70 p-3.5 rounded-2xl border border-rose-200 space-y-2">
                <h5 className="text-xs font-black text-rose-900 flex items-center gap-1.5 uppercase tracking-wide">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  Cần tránh (Common Mistakes)
                </h5>
                <ul className="space-y-1.5 text-xs text-rose-950">
                  {category.donts?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1.5 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 4: THỬ THÁCH 10 CÂU HỎI TRẮC NGHIỆM & HUY HIỆU */}
          {activeTab === 'quiz' && quizList.length > 0 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Huy hiệu banner nếu đã hoàn thành */}
              {hasEarnedBadge && (
                <div className="p-3 bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-emerald-500/20 rounded-2xl border border-amber-300 flex items-center gap-3">
                  <div className="text-3xl shrink-0">
                    {category.badgeReward?.icon || '🏆'}
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-amber-900 tracking-wider">
                      Huy hiệu danh dự đã đạt
                    </span>
                    <h5 className="text-xs font-black text-emerald-950">
                      {category.badgeReward?.title || 'Chuyên gia Môi trường'}
                    </h5>
                    <p className="text-[11px] text-neutral-600 mt-0.5">
                      {category.badgeReward?.description || 'Bạn đã xuất sắc trả lời đúng 10/10 câu hỏi!'}
                    </p>
                  </div>
                </div>
              )}

              {/* Màn hình kết quả khi hoàn thành 10 câu */}
              {isFinished ? (
                <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm text-center space-y-4 animate-in zoom-in-95 duration-200">
                  <div className="text-5xl">
                    {totalCorrect === quizList.length ? (category.badgeReward?.icon || '🏆') : '🎯'}
                  </div>

                  <div>
                    <h4 className="text-lg font-black text-emerald-950">
                      {totalCorrect === quizList.length ? 'Chúc mừng bạn xuất sắc đạt 10/10!' : 'Hoàn thành bài thi!'}
                    </h4>
                    <p className="text-xs text-neutral-600 mt-1">
                      Bạn đã trả lời đúng <strong className="text-emerald-800 text-sm font-black">{totalCorrect}/{quizList.length}</strong> câu hỏi.
                    </p>
                  </div>

                  {totalCorrect === quizList.length ? (
                    <div className="bg-gradient-to-b from-amber-50 to-yellow-50 p-4 rounded-2xl border border-amber-300 space-y-2">
                      <span className="text-xs font-black text-amber-900 uppercase tracking-wide flex items-center justify-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-600" />
                        ĐÃ MỞ KHÓA HUY HIỆU DANH DỰ
                      </span>
                      <p className="text-sm font-extrabold text-emerald-950">
                        {category.badgeReward?.title}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {category.badgeReward?.description}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-neutral-50 p-3.5 rounded-2xl border border-neutral-200 text-xs text-neutral-600">
                      💡 Hãy cố gắng đạt trọn vẹn <strong>10/10 câu</strong> đúng để mở khóa Huy hiệu <strong>{category.badgeReward?.title || 'Chuyên gia'}</strong> bạn nhé!
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-xs active:scale-[0.99]"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Làm lại thử thách (đã xáo trộn câu & đáp án mới)</span>
                  </button>
                </div>
              ) : (
                /* Màn hình câu hỏi đang làm */
                <div className="space-y-3.5">
                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-neutral-600 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-950 font-black">
                          Câu {currentQuestionIndex + 1} / {quizList.length}
                        </span>
                        <button
                          type="button"
                          onClick={handleResetQuiz}
                          title="Xáo trộn lại toàn bộ thứ tự câu hỏi và các đáp án"
                          className="inline-flex items-center gap-1 text-[11px] text-emerald-800 hover:text-emerald-950 font-bold bg-emerald-100 hover:bg-emerald-200/80 px-2 py-0.5 rounded-full transition active:scale-95"
                        >
                          <Shuffle className="w-3 h-3" />
                          <span>Đảo câu hỏi</span>
                        </button>
                      </div>
                      <span className="text-emerald-700 font-extrabold">
                        Đúng: {totalCorrect} câu
                      </span>
                    </div>
                    <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-full transition-all duration-300"
                        style={{ width: `${((currentQuestionIndex + 1) / quizList.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Question Card */}
                  <div className="p-3.5 bg-emerald-50/80 rounded-2xl border border-emerald-200">
                    <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-emerald-700" />
                      Kiến thức chuyên sâu: {category.title}
                    </span>
                    <h4 className="text-sm font-extrabold text-emerald-950 mt-1 leading-snug">
                      {currentQuestion?.question}
                    </h4>
                  </div>

                  {/* Options List với huy hiệu A, B, C, D */}
                  <div className="space-y-2">
                    {currentQuestion?.options.map((option, idx) => {
                      const isSelected = selectedAnswers[currentQuestionIndex] === idx;
                      const optionLetters = ['A', 'B', 'C', 'D'];
                      const letter = optionLetters[idx] || `${idx + 1}`;

                      let btnStyle = 'bg-white border-neutral-200 text-neutral-800 hover:bg-neutral-50 hover:border-emerald-300';
                      let badgeStyle = 'bg-neutral-100 text-neutral-700 border-neutral-200';

                      if (isAnswerSubmitted) {
                        if (idx === currentQuestion.answerIndex) {
                          btnStyle = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                          badgeStyle = 'bg-white text-emerald-800 border-white font-black';
                        } else if (isSelected) {
                          btnStyle = 'bg-red-600 text-white border-red-600 font-bold';
                          badgeStyle = 'bg-white text-red-700 border-white font-black';
                        } else {
                          btnStyle = 'bg-neutral-100/80 text-neutral-400 border-neutral-200';
                          badgeStyle = 'bg-neutral-200 text-neutral-400 border-neutral-300';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswerSubmitted}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full p-3 rounded-2xl border text-left text-xs font-semibold flex items-center justify-between transition active:scale-[0.99] shadow-2xs ${btnStyle}`}
                        >
                          <div className="flex items-center gap-2.5 flex-1 pr-2">
                            <span className={`w-6 h-6 rounded-lg text-[11px] border flex items-center justify-center shrink-0 font-bold ${badgeStyle}`}>
                              {letter}
                            </span>
                            <span className="leading-snug">{option}</span>
                          </div>
                          {isAnswerSubmitted && idx === currentQuestion.answerIndex && (
                            <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                          )}
                          {isAnswerSubmitted && isSelected && idx !== currentQuestion.answerIndex && (
                            <XCircle className="w-4 h-4 text-white shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Scientific Explanation & Next Button */}
                  {isAnswerSubmitted && (
                    <div className={`p-3.5 rounded-2xl border text-xs space-y-2 animate-in zoom-in-95 duration-150 ${
                      selectedAnswers[currentQuestionIndex] === currentQuestion.answerIndex
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                    }`}>
                      <div className="flex items-center gap-1.5 font-black text-xs">
                        {selectedAnswers[currentQuestionIndex] === currentQuestion.answerIndex ? '🎉 Chuẩn xác!' : '💡 Lời giải thích:'}
                      </div>
                      <p className="leading-relaxed font-medium">
                        {currentQuestion.explanation}
                      </p>

                      <div className="pt-2 border-t border-emerald-200/60 flex justify-end">
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition active:scale-95"
                        >
                          <span>{currentQuestionIndex < quizList.length - 1 ? 'Câu tiếp theo' : 'Xem tổng kết & Huy hiệu'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-neutral-50 border-t border-neutral-200/80 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-neutral-200 text-neutral-700 font-bold text-xs hover:bg-neutral-300 transition"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onNavigateToCamera) {
                onNavigateToCamera();
              }
            }}
            className="flex-1 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm"
          >
            <span>Quét mở khóa ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
