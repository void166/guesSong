import React, { useState, useEffect, useRef } from 'react';
import { Music, Trophy, X, Check } from 'lucide-react';

export default function App() {
  const [gameMode, setGameMode] = useState(null);
  const [inputId, setInputId] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const audioRef = useRef(null);
  const timerRef = useRef(null);

  // ⚙️ Backend URL - өөрийн портоор солих
  const API_URL = 'http://localhost:4000/api';

  // 🎵 Quiz татах
  const fetchQuiz = async () => {
    if (!inputId.trim()) {
      setError('ID оруулна уу!');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      let url = '';
      if (gameMode === 'artist-top') url = `${API_URL}/artist/${inputId}/top`;
      if (gameMode === 'artist-all') url = `${API_URL}/artist/${inputId}/all`;
      if (gameMode === 'album') url = `${API_URL}/album/${inputId}`;
      if (gameMode === 'genre') url = `${API_URL}/genre/${inputId}/songs`;

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Алдаа гарлаа');

      setQuiz(data);
      setTimeLeft(10);
      setSelectedAnswer(null);
      setShowResult(false);
      setTotalQuestions(prev => prev + 1);
      
    } catch (err) {
      setError(err.message);
      setQuiz(null);
    } finally {
      setLoading(false);
    }
  };

  // ⏱️ 10 секундийн таймер
  useEffect(() => {
    if (!quiz || showResult) return;

    audioRef.current?.play();
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          audioRef.current?.pause();
          setShowResult(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timerRef.current);
      audioRef.current?.pause();
    };
  }, [quiz, showResult]);

  // ✅ Хариулт сонгох
  const handleAnswer = (option) => {
    if (showResult) return;
    
    setSelectedAnswer(option);
    clearInterval(timerRef.current);
    audioRef.current?.pause();
    setShowResult(true);

    if (option === quiz.correctSong.title) {
      setScore(prev => prev + 1);
    }
  };

  // 🔄 Дараагийн асуулт
  const handleNext = () => {
    fetchQuiz();
  };

  // 🏠 Эхлэл рүү буцах
  const handleReset = () => {
    setGameMode(null);
    setQuiz(null);
    setScore(0);
    setTotalQuestions(0);
    setInputId('');
    setError('');
  };

  // 🎨 UI - Эхлэх цонх
  if (!gameMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <Music className="w-16 h-16 mx-auto mb-4 text-purple-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Music Quiz
            </h1>
            <p className="text-gray-600 mt-2">developed by Baani</p>
            <p className="text-gray-600 mt-2">Дуу таах тоглоом</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setGameMode('artist-top')}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition"
            >
              🎤 Artist Top Songs
            </button>
            <button
              onClick={() => setGameMode('artist-all')}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition"
            >
              🎸 Artist All Songs
            </button>
            <button
              onClick={() => setGameMode('album')}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition"
            >
              💿 Album Songs
            </button>
            <button
              onClick={() => setGameMode('genre')}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition"
            >
              🎧 Genre Songs
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 🎨 UI - ID оруулах цонх
  if (!quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <button
            onClick={handleReset}
            className="mb-6 text-purple-600 hover:text-purple-800 font-semibold"
          >
            ← Буцах
          </button>

          <h2 className="text-2xl font-bold mb-6 text-gray-800">
            {gameMode === 'artist-top' && '🎤 Artist ID оруулна уу'}
            {gameMode === 'artist-all' && '🎸 Artist ID оруулна уу'}
            {gameMode === 'album' && '💿 Album ID оруулна уу'}
            {gameMode === 'genre' && '🎧 Genre ID оруулна уу'}
          </h2>

          <input
            type="text"
            value={inputId}
            onChange={(e) => setInputId(e.target.value)}
            placeholder="ID..."
            className="w-full border-2 border-purple-300 rounded-xl px-4 py-3 mb-4 focus:border-purple-500 focus:outline-none"
          />

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          <button
            onClick={fetchQuiz}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Уншиж байна...' : 'Эхлэх'}
          </button>

          <div className="mt-6 p-4 bg-blue-50 rounded-xl text-sm text-gray-700">
            <p className="font-semibold mb-2">💡 Жишээ ID:</p>
            <p>• Artist: 13 (Eminem)</p>
            <p>• Album: 302127</p>
            <p>• Genre: 132 (Pop)</p>
          </div>
        </div>
      </div>
    );
  }

  // 🎨 UI - Тоглоомын дэлгэц
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={handleReset}
            className="text-purple-600 hover:text-purple-800 font-semibold"
          >
            ← Буцах
          </button>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full">
              <Trophy className="w-5 h-5 text-purple-600" />
              <span className="font-bold text-purple-800">{score}/{totalQuestions}</span>
            </div>
          </div>
        </div>

        {/* Audio */}
        <audio ref={audioRef} src={quiz.preview} />

        {/* Timer */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-600">Үлдсэн хугацаа</span>
            <span className={`text-2xl font-bold ${timeLeft <= 3 ? 'text-red-500' : 'text-purple-600'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                timeLeft <= 3 ? 'bg-red-500' : 'bg-purple-500'
              }`}
              style={{ width: `${(timeLeft / 10) * 100}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-6 rounded-2xl mb-6 text-center">
          <Music className="w-12 h-12 mx-auto mb-3 text-purple-600" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Энэ дуу юу вэ?
          </h2>
          <p className="text-gray-600">
            {quiz.source === 'artist-top' && `🎤 ${quiz.artistName}`}
            {quiz.source === 'artist' && `🎸 ${quiz.artistName}`}
            {quiz.source === 'album' && `💿 ${quiz.albumName}`}
            {quiz.source === 'genre' && `🎧 ${quiz.radioName}`}
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 gap-3 mb-6">
          {quiz.options.map((option, index) => {
            const isCorrect = option === quiz.correctSong.title;
            const isSelected = option === selectedAnswer;
            
            let buttonClass = 'w-full p-4 rounded-xl font-semibold transition transform hover:scale-105 flex items-center justify-between';
            
            if (showResult) {
              if (isCorrect) {
                buttonClass += ' bg-green-500 text-white';
              } else if (isSelected) {
                buttonClass += ' bg-red-500 text-white';
              } else {
                buttonClass += ' bg-gray-200 text-gray-500';
              }
            } else {
              buttonClass += ' bg-white border-2 border-purple-300 text-gray-800 hover:border-purple-500';
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                disabled={showResult}
                className={buttonClass}
              >
                <span className="text-left">{option}</span>
                {showResult && isCorrect && <Check className="w-6 h-6" />}
                {showResult && isSelected && !isCorrect && <X className="w-6 h-6" />}
              </button>
            );
          })}
        </div>

        {/* Result */}
        {showResult && (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl text-center ${
              selectedAnswer === quiz.correctSong.title
                ? 'bg-green-100 border-2 border-green-500'
                : 'bg-red-100 border-2 border-red-500'
            }`}>
              <p className={`text-xl font-bold ${
                selectedAnswer === quiz.correctSong.title ? 'text-green-700' : 'text-red-700'
              }`}>
                {selectedAnswer === quiz.correctSong.title ? '✅ Зөв!' : '❌ Буруу!'}
              </p>
              <p className="text-gray-700 mt-2">
                Зөв хариулт: <span className="font-bold">{quiz.correctSong.title}</span>
              </p>
              <p className="text-gray-600 text-sm">
                {quiz.correctSong.artist}
              </p>
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition"
            >
              Дараагийн асуулт →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}