import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Baby, 
  Music, 
  Gamepad2, 
  Palette, 
  Star, 
  Heart, 
  Cloud, 
  Sun,
  Lock,
  ArrowRight,
  Youtube,
  SpellCheck,
  Trophy,
  RefreshCcw,
  Volume2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const SPELLING_WORDS = [
  { word: 'SUN', emoji: '☀️', hint: 'It shines in the sky!' },
  { word: 'CAT', emoji: '🐱', hint: 'It says Meow!' },
  { word: 'DOG', emoji: '🐶', hint: 'It says Woof!' },
  { word: 'APPLE', emoji: '🍎', hint: 'A crunchy red fruit!' },
  { word: 'CAR', emoji: '🚗', hint: 'Vroom vroom!' },
  { word: 'BALL', emoji: '⚽', hint: 'You can kick it!' },
  { word: 'FISH', emoji: '🐟', hint: 'It swims in water!' },
  { word: 'BIRD', emoji: '🐦', hint: 'It flies in the sky!' },
  { word: 'TREE', emoji: '🌳', hint: 'It has green leaves!' },
  { word: 'MOON', emoji: '🌙', hint: 'It shines at night!' },
  { word: 'STAR', emoji: '⭐', hint: 'Twinkle twinkle!' },
  { word: 'BOOK', emoji: '📖', hint: 'You can read it!' },
  { word: 'CAKE', emoji: '🍰', hint: 'Sweet and yummy!' },
  { word: 'DUCK', emoji: '🦆', hint: 'It says Quack!' },
  { word: 'FROG', emoji: '🐸', hint: 'It says Ribbit!' },
  { word: 'HAT', emoji: '🎩', hint: 'You wear it on your head!' },
  { word: 'ICE', emoji: '🧊', hint: 'Very cold!' },
  { word: 'JAM', emoji: '🍓', hint: 'Sweet fruit spread!' },
  { word: 'KITE', emoji: '🪁', hint: 'Flies in the wind!' },
  { word: 'LION', emoji: '🦁', hint: 'King of the jungle!' },
  { word: 'MILK', emoji: '🥛', hint: 'Drink it for strong bones!' },
  { word: 'NOSE', emoji: '👃', hint: 'You use it to smell!' },
  { word: 'OWL', emoji: '🦉', hint: 'It says Hoot!' },
  { word: 'PIG', emoji: '🐷', hint: 'It says Oink!' },
  { word: 'QUEEN', emoji: '👑', hint: 'She wears a crown!' },
  { word: 'RAIN', emoji: '🌧️', hint: 'Water from the clouds!' },
  { word: 'SHIP', emoji: '🚢', hint: 'A big boat!' },
  { word: 'TIGER', emoji: '🐯', hint: 'A big striped cat!' },
  { word: 'UP', emoji: '⬆️', hint: 'Opposite of down!' },
  { word: 'VAN', emoji: '🚐', hint: 'A big car!' },
  { word: 'WOLF', emoji: '🐺', hint: 'It howls at the moon!' },
  { word: 'BOX', emoji: '📦', hint: 'You can put things in it!' },
  { word: 'YO-YO', emoji: '🪀', hint: 'Goes up and down!' },
  { word: 'ZEBRA', emoji: '🦓', hint: 'Has black and white stripes!' },
  { word: 'ANT', emoji: '🐜', hint: 'A tiny busy insect!' },
  { word: 'BEE', emoji: '🐝', hint: 'It makes honey!' },
  { word: 'CUP', emoji: '☕', hint: 'You drink from it!' },
  { word: 'DRUM', emoji: '🥁', hint: 'You can play music on it!' },
  { word: 'EGG', emoji: '🥚', hint: 'Chickens lay them!' },
  { word: 'FAN', emoji: '🌀', hint: 'It keeps you cool!' },
  { word: 'GOAT', emoji: '🐐', hint: 'It has horns!' },
  { word: 'HAND', emoji: '✋', hint: 'You have five fingers on it!' },
  { word: 'INK', emoji: '🖋️', hint: 'Used for writing!' },
  { word: 'JET', emoji: '✈️', hint: 'A very fast plane!' },
  { word: 'KEY', emoji: '🔑', hint: 'Opens a lock!' },
  { word: 'LAMP', emoji: '💡', hint: 'It gives light!' },
  { word: 'MAP', emoji: '🗺️', hint: 'Shows you where to go!' },
  { word: 'NET', emoji: '🕸️', hint: 'Used to catch fish!' },
  { word: 'PEAR', emoji: '🍐', hint: 'A sweet green fruit!' },
  { word: 'ROSE', emoji: '🌹', hint: 'A beautiful flower!' },
];

const numberToWords = (num: number): string => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  if (num === 0) return 'Zero';
  if (num < 10) return ones[num];
  if (num < 20) return teens[num - 10];
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '');
  if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 !== 0 ? ' and ' + numberToWords(num % 100) : '');
  return num.toString();
};

const RHYMES = [
  { id: 'tgbNymZ7vqY', title: 'Wheels on the Bus' },
  { id: 'yCjJyiqpAuU', title: 'Old MacDonald' },
  { id: '1GDFa-nEzlg', title: 'Twinkle Twinkle' },
];

export const SafeExperience = () => {
  const [showExitModal, setShowExitModal] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState<any>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [userSpelling, setUserSpelling] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  const [customNumber, setCustomNumber] = useState<string>('');
  const navigate = useNavigate();

  const alphabets = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // Scramble letters when the word changes
  useEffect(() => {
    const word = SPELLING_WORDS[currentWordIndex].word;
    const letters = word.split('').sort(() => Math.random() - 0.5);
    setScrambledLetters(letters);
    setUserSpelling('');
  }, [currentWordIndex]);
  const cartoons = [
    { 
      name: 'Happy Sun', 
      icon: <Sun className="text-yellow-400 w-16 h-16" />, 
      color: 'text-yellow-400',
      fact: "The Sun is a giant star that gives us light and warmth! It's so big that a million Earths could fit inside it. It's the center of our solar system!" 
    },
    { 
      name: 'Fluffy Cloud', 
      icon: <Cloud className="text-blue-300 w-16 h-16" />, 
      color: 'text-blue-300',
      fact: "Clouds are made of millions of tiny water droplets or ice crystals. They look like cotton candy in the sky!" 
    },
    { 
      name: 'Magic Star', 
      icon: <Star className="text-yellow-300 w-16 h-16" />, 
      color: 'text-yellow-300',
      fact: "Stars are huge balls of burning gas. The twinkling you see is caused by the Earth's atmosphere moving the light!" 
    },
    { 
      name: 'Kind Heart', 
      icon: <Heart className="text-red-400 w-16 h-16" />, 
      color: 'text-red-400',
      fact: "Your heart is a muscle that pumps blood all around your body. It never takes a break, even when you sleep!" 
    },
  ];

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.2;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const handleLetterClick = (letter: string) => {
    speak(letter);
  };

  const handleSpellingLetter = (letter: string) => {
    speak(letter);
    const currentWord = SPELLING_WORDS[currentWordIndex].word;
    const nextCharIndex = userSpelling.length;
    
    if (letter === currentWord[nextCharIndex]) {
      const nextSpelling = userSpelling + letter;
      setUserSpelling(nextSpelling);
      
      if (nextSpelling === currentWord) {
        speak(`Great job! You spelled ${currentWord}!`);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setUserSpelling('');
          setCurrentWordIndex((prev) => (prev + 1) % SPELLING_WORDS.length);
        }, 2000);
      }
    } else {
      speak('Try again!');
      // Shake animation or visual feedback could go here
    }
  };

  const handleExit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const currentTimePassword = `${hours}${minutes}`;

    if (password === currentTimePassword) {
      navigate('/');
    } else {
      setError('Oops! That is not the right magic code. Try again!');
      setPassword('');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#FFF9E6] z-[100] overflow-y-auto font-sans">
      {/* Kids Header */}
      <div className="p-6 flex justify-between items-center bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-pink-400 rounded-2xl flex items-center justify-center text-white shadow-lg rotate-3">
            <Baby size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-pink-500 tracking-tight">Kids Zone</h1>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Safe & Fun Experience</p>
          </div>
        </div>
        
        <button 
          onClick={() => setShowExitModal(true)}
          className="w-12 h-12 bg-white border-4 border-blue-100 rounded-2xl flex items-center justify-center text-blue-400 hover:bg-blue-50 transition-colors shadow-sm"
        >
          <X size={24} strokeWidth={3} />
        </button>
      </div>

      <div className="max-w-6xl mx-auto p-8 space-y-24 pb-24">
        {/* Spelling Game */}
        <section className="bg-white p-10 rounded-[40px] shadow-2xl border-4 border-pink-100">
          <h2 className="text-3xl font-black text-center mb-10 text-pink-500 flex items-center justify-center gap-4">
            <SpellCheck className="w-8 h-8" />
            Spelling Bee
          </h2>
          
          <div className="flex flex-col items-center gap-8">
            <motion.div 
              key={currentWordIndex}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-8xl mb-4"
            >
              {SPELLING_WORDS[currentWordIndex].emoji}
            </motion.div>
            
            <div className="flex gap-4">
              {SPELLING_WORDS[currentWordIndex].word.split('').map((char, i) => (
                <div 
                  key={i}
                  className={clsx(
                    "w-16 h-16 border-b-4 flex items-center justify-center text-4xl font-black transition-all",
                    userSpelling[i] ? "border-pink-500 text-pink-500" : "border-gray-200 text-transparent"
                  )}
                >
                  {userSpelling[i] || '_'}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-3 max-w-2xl">
              {scrambledLetters.map((letter, i) => (
                <motion.button
                  key={`${currentWordIndex}-${i}`}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleSpellingLetter(letter)}
                  className="w-14 h-14 bg-pink-50 rounded-xl flex items-center justify-center text-2xl font-black text-pink-500 border-b-4 border-pink-200 hover:bg-pink-100 transition-colors"
                >
                  {letter}
                </motion.button>
              ))}
              <button 
                onClick={() => {
                  setUserSpelling('');
                  speak('Starting over!');
                }}
                className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border-b-4 border-gray-200 hover:bg-gray-100 transition-colors"
              >
                <RefreshCcw size={20} />
              </button>
            </div>

            <p className="text-lg font-bold text-gray-400 italic">
              {SPELLING_WORDS[currentWordIndex].hint}
            </p>

            {showSuccess && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex items-center gap-2 text-green-500 font-black text-2xl"
              >
                <Trophy className="w-8 h-8" />
                AMAZING!
              </motion.div>
            )}
          </div>
        </section>

        {/* Rhyme Time (Videos) */}
        <section>
          <h2 className="text-3xl font-black text-center mb-10 text-blue-500 flex items-center justify-center gap-4">
            <Youtube className="w-8 h-8" />
            Rhyme Time
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {RHYMES.map((rhyme) => (
              <div key={rhyme.id} className="bg-white rounded-3xl overflow-hidden shadow-xl border-4 border-blue-50">
                <div className="aspect-video">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${rhyme.id}`}
                    title={rhyme.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <div className="p-4 text-center font-black text-blue-400">
                  {rhyme.title}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Alphabet Fun */}
        <section>
          <h2 className="text-3xl font-black text-center mb-10 text-purple-500 flex items-center justify-center gap-4">
            <Music className="w-8 h-8" />
            Alphabet Fun
          </h2>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-4">
            {alphabets.map((letter) => (
              <motion.div 
                key={letter}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleLetterClick(letter)}
                className={clsx(
                  "aspect-square bg-white rounded-2xl shadow-lg flex items-center justify-center text-3xl font-black border-b-8 transition-all cursor-pointer",
                  "border-purple-100 text-purple-500 hover:border-purple-200"
                )}
              >
                {letter}
              </motion.div>
            ))}
          </div>
        </section>

        {/* Number Counting */}
        <section>
          <h2 className="text-3xl font-black text-center mb-10 text-green-500 flex items-center justify-center gap-4">
            <Gamepad2 className="w-8 h-8" />
            Let's Count!
          </h2>
          
          <div className="flex flex-col items-center gap-10">
            {/* Quick Numbers */}
            <div className="flex flex-wrap justify-center gap-6">
              {numbers.map((num, i) => (
                <motion.div 
                  key={num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => speak(num.toString())}
                  transition={{ delay: i * 0.05 }}
                  className="w-20 h-20 bg-white rounded-full shadow-xl flex items-center justify-center text-3xl font-black text-green-500 border-4 border-green-50 cursor-pointer hover:bg-green-50 transition-colors"
                >
                  {num}
                </motion.div>
              ))}
            </div>

            {/* Custom Number Input */}
            <div className="bg-white p-8 rounded-[40px] shadow-xl border-4 border-green-100 w-full max-w-xl text-center space-y-6">
              <p className="text-xl font-black text-green-600">Enter any number to hear it!</p>
              <div className="flex gap-4">
                <input 
                  type="number" 
                  value={customNumber}
                  onChange={(e) => setCustomNumber(e.target.value)}
                  placeholder="Type a number..."
                  className="flex-1 px-6 py-4 bg-green-50 border-2 border-green-100 rounded-2xl text-2xl font-black text-green-700 outline-none focus:border-green-400 transition-all"
                />
                <button 
                  onClick={() => {
                    const num = parseInt(customNumber);
                    if (!isNaN(num)) {
                      speak(numberToWords(num));
                    }
                  }}
                  className="px-6 bg-green-500 text-white rounded-2xl font-black hover:bg-green-600 transition-colors shadow-lg shadow-green-200"
                >
                  <Volume2 size={24} />
                </button>
              </div>
              
              {customNumber && !isNaN(parseInt(customNumber)) && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-green-50 rounded-2xl"
                >
                  <p className="text-2xl font-black text-green-500">
                    {numberToWords(parseInt(customNumber))}
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* Cartoon Friends */}
        <section>
          <h2 className="text-3xl font-black text-center mb-10 text-orange-500 flex items-center justify-center gap-4">
            <Palette className="w-8 h-8" />
            Meet Your Friends
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {cartoons.map((friend, i) => (
              <motion.div 
                key={i}
                whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
                onClick={() => {
                  speak(`Hello, I am ${friend.name}. Click to learn more!`);
                  setSelectedFriend(friend);
                }}
                className="bg-white p-8 rounded-[40px] shadow-xl shadow-orange-100 flex flex-col items-center gap-4 border-4 border-orange-50 cursor-pointer"
              >
                <div className="p-6 bg-orange-50 rounded-full">
                  {friend.icon}
                </div>
                <span className="font-black text-orange-400 text-lg">{friend.name}</span>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {/* Friend Detail Modal */}
      <AnimatePresence>
        {selectedFriend && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[120] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[40px] p-10 shadow-2xl relative overflow-hidden text-center"
            >
              <button 
                onClick={() => setSelectedFriend(null)}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>

              <div className="space-y-6">
                <motion.div 
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="w-32 h-32 bg-orange-50 rounded-full flex items-center justify-center mx-auto"
                >
                  {selectedFriend.icon}
                </motion.div>
                
                <div className="space-y-4">
                  <h3 className={`text-4xl font-black ${selectedFriend.color}`}>{selectedFriend.name}</h3>
                  <div className="bg-orange-50 p-6 rounded-3xl">
                    <p className="text-xl font-bold text-gray-700 leading-relaxed">
                      {selectedFriend.fact}
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    speak(selectedFriend.fact);
                  }}
                  className="flex items-center gap-2 mx-auto bg-orange-400 text-white px-6 py-3 rounded-2xl font-black hover:bg-orange-500 transition-colors"
                >
                  <Volume2 size={20} />
                  Listen to Fact
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exit Modal (Parental Control) */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[110] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[40px] p-10 shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => setShowExitModal(false)}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>

              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-3xl flex items-center justify-center mx-auto">
                  <Lock size={40} />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-gray-800">Parental Control</h3>
                  <p className="text-gray-500 font-medium">Please enter the current time as the magic code to exit (e.g., 12:30 is 1230)</p>
                </div>

                <form onSubmit={handleExit} className="space-y-4">
                  <input 
                    type="text" 
                    maxLength={4}
                    placeholder="Enter Magic Code"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-6 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-center text-2xl font-black tracking-[0.5em] focus:border-blue-500 focus:bg-white outline-none transition-all"
                    autoFocus
                  />
                  
                  {error && (
                    <motion.p 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 font-bold text-sm"
                    >
                      {error}
                    </motion.p>
                  )}

                  <button 
                    type="submit"
                    className="w-full py-4 bg-blue-500 text-white rounded-2xl font-black text-lg shadow-lg shadow-blue-200 hover:bg-blue-600 transition-all flex items-center justify-center gap-2"
                  >
                    Unlock Magic
                    <ArrowRight size={20} />
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
