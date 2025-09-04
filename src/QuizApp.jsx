import React, { useEffect, useReducer } from 'react';

// The root component for the entire quiz application.
function App() {
  const initialState = {
    view: 'loading', // 'loading', 'quiz', 'results', 'error'
    questions: [],
    currentQuestionIndex: 0,
    userAnswers: [],
    score: 0,
    loading: true,
    error: null,
  };

  function quizReducer(state, action) {
    switch (action.type) {
      case 'SET_QUESTIONS':
        return {
          ...state,
          questions: action.payload,
          loading: false,
          view: 'quiz',
          error: null,
        };
      case 'SET_ERROR':
        return {
          ...state,
          loading: false,
          view: 'error',
          error: action.payload,
        };
      case 'ANSWER_QUESTION':
        const { questionIndex, selectedAnswer, correctAnswer } = action.payload;
        const newScore = selectedAnswer === correctAnswer ? state.score + 1 : state.score;
        const newAnswers = [...state.userAnswers, {
          question: state.questions[questionIndex].question,
          userAnswer: selectedAnswer,
          correctAnswer: correctAnswer,
          isCorrect: selectedAnswer === correctAnswer,
        }];
        const nextQuestionIndex = questionIndex + 1;
        
        // Check if this was the last question
        if (nextQuestionIndex >= state.questions.length) {
          return {
            ...state,
            userAnswers: newAnswers,
            score: newScore,
            view: 'results',
          };
        }
        
        return {
          ...state,
          userAnswers: newAnswers,
          score: newScore,
          currentQuestionIndex: nextQuestionIndex,
        };
      case 'RESTART_QUIZ':
        return {
          ...initialState,
          questions: state.questions, // Keep the same questions for a quick restart
          view: 'quiz',
          loading: false,
        };
      case 'RESTART_WITH_NEW_QUESTIONS':
        return initialState;
      default:
        return state;
    }
  }

  const [state, dispatch] = useReducer(quizReducer, initialState);

  // Function to shuffle an array (Fisher-Yates shuffle)
  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  useEffect(() => {
    // Local JSON data source to ensure the app works offline
    const localQuestions = [
      {
        question: "Which of the following is the capital of France?",
        correct_answer: "Paris",
        incorrect_answers: ["London", "Berlin", "Madrid"],
      },
      {
        question: "What is the largest planet in our solar system?",
        correct_answer: "Jupiter",
        incorrect_answers: ["Mars", "Saturn", "Neptune"],
      },
      {
        question: "What is the chemical symbol for water?",
        correct_answer: "H₂O",
        incorrect_answers: ["O₂", "CO₂", "NaCl"],
      },
      {
        question: "What is the highest mountain in the world?",
        correct_answer: "Mount Everest",
        incorrect_answers: ["K2", "Kangchenjunga", "Lhotse"],
      },
      {
        question: "Which animal is known as the 'King of the Jungle'?",
        correct_answer: "Lion",
        incorrect_answers: ["Tiger", "Elephant", "Bear"],
      },
    ];

    const formattedQuestions = localQuestions.map(q => {
      const allOptions = [...q.incorrect_answers, q.correct_answer];
      return {
        ...q,
        options: shuffleArray(allOptions),
      };
    });

    dispatch({ type: 'SET_QUESTIONS', payload: formattedQuestions });
  }, []); // Empty dependency array means this runs once on component mount

  const handleAnswerClick = (selectedAnswer) => {
    dispatch({
      type: 'ANSWER_QUESTION',
      payload: {
        questionIndex: state.currentQuestionIndex,
        selectedAnswer: selectedAnswer,
        correctAnswer: state.questions[state.currentQuestionIndex].correct_answer,
      },
    });
  };

  // Render Logic based on view state
  let content;

  if (state.view === 'loading') {
    content = (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-t-4 border-blue-500 rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-700 text-lg font-medium">Loading quiz questions...</p>
      </div>
    );
  } else if (state.view === 'error') {
    content = (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <p className="text-red-600 text-lg font-bold mb-4">Error:</p>
        <p className="text-gray-700">{state.error}</p>
      </div>
    );
  } else if (state.view === 'quiz') {
    const currentQuestion = state.questions[state.currentQuestionIndex];
    content = (
      <div className="flex flex-col items-center justify-center p-6 space-y-6">
        {/* Progress and Score */}
        <div className="w-full flex justify-between items-center text-gray-600 text-lg font-medium">
          <span>Question {state.currentQuestionIndex + 1} of {state.questions.length}</span>
          <span>Score: {state.score}</span>
        </div>
        
        {/* Question Card */}
        <div className="w-full max-w-xl bg-white p-8 rounded-2xl shadow-lg border border-gray-200 animate-fadeIn">
          <p className="text-xl md:text-2xl font-semibold text-gray-800 leading-relaxed" dangerouslySetInnerHTML={{ __html: currentQuestion.question }}></p>
        </div>
        
        {/* Options */}
        <div className="w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerClick(option)}
              className="w-full bg-blue-50 hover:bg-blue-100 text-blue-800 font-medium py-4 px-6 rounded-xl transition-all duration-200 text-left border border-blue-200"
            >
              <span dangerouslySetInnerHTML={{ __html: option }}></span>
            </button>
          ))}
        </div>
      </div>
    );
  } else if (state.view === 'results') {
    content = (
      <div className="flex flex-col items-center p-6 space-y-6">
        <div className="w-full max-w-xl text-center bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
          <p className="text-2xl text-green-600 font-bold mb-6">You scored {state.score} out of {state.questions.length}!</p>
          <button
            onClick={() => dispatch({ type: 'RESTART_QUIZ' })}
            className="w-full md:w-auto bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 shadow-md transform hover:scale-105"
          >
            Restart Quiz
          </button>
        </div>

        {/* Results Summary */}
        <div className="w-full max-w-xl bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">Summary of Answers</h3>
          <div className="space-y-4">
            {state.userAnswers.map((answer, index) => (
              <div key={index} className={`p-4 rounded-xl border-l-4 ${answer.isCorrect ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                <p className="font-semibold text-gray-800 mb-1" dangerouslySetInnerHTML={{ __html: answer.question }}></p>
                <p className="text-sm">
                  Your Answer: <span className={`font-medium ${answer.isCorrect ? 'text-green-600' : 'text-red-600'}`} dangerouslySetInnerHTML={{ __html: answer.userAnswer }}></span>
                </p>
                {!answer.isCorrect && (
                  <p className="text-sm text-gray-700">
                    Correct Answer: <span className="font-medium text-green-600" dangerouslySetInnerHTML={{ __html: answer.correctAnswer }}></span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 antialiased flex items-center justify-center p-4">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body { font-family: 'Inter', sans-serif; }
          .animate-fadeIn {
            animation: fadeIn 0.5s ease-in-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
      <div className="w-full max-w-3xl">
        {content}
      </div>
    </div>
  );
}

export default App;
