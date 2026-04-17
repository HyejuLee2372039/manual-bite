import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Cafe, UserProfile } from '../types';
import { Search, SlidersHorizontal, Plus, Star, MapPin, Volume2, Battery, Users, Wifi, Clock, Sparkles, Cake, Coffee as CoffeeIcon, Map as MapIcon, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { searchCafesWithMaps } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { Logo } from '../components/Logo';

interface HomeProps {
  user: UserProfile | null;
}

export default function Home({ user }: HomeProps) {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiResult, setAiResult] = useState<{ cafes: any[], narrative: string } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [addingCafe, setAddingCafe] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'cafes'), orderBy('studyScore', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const cafeList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Cafe));
      setCafes(cafeList);
    });

    // Check location permission
    if ("geolocation" in navigator) {
      navigator.permissions.query({ name: 'geolocation' as PermissionName }).then(status => {
        if (status.state === 'prompt') {
          setShowLocationPrompt(true);
        } else if (status.state === 'granted') {
          requestLocation();
        }
      });
    }

    return () => unsubscribe();
  }, []);

  const requestLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setShowLocationPrompt(false);
        },
        (error) => {
          console.error("Location error:", error);
          setShowLocationPrompt(false);
        }
      );
    }
  };

  const handleAiSearch = async () => {
    if (!searchQuery.trim()) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const result = await searchCafesWithMaps(searchQuery, location || undefined);
      setAiResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  const quickAddCafe = async (liveCafe: any) => {
    if (!user) return;
    setAddingCafe(liveCafe.name);
    try {
      const newCafe = {
        name: liveCafe.name,
        address: liveCafe.address,
        location: { lat: 37.5665, lng: 126.9780 }, // Default Seoul
        avgNoise: liveCafe.estimatedScores.noise,
        avgOutlets: liveCafe.estimatedScores.outlets,
        avgSeats: liveCafe.estimatedScores.seats,
        avgWifi: 2,
        avgStayTime: 2,
        avgDessert: liveCafe.estimatedScores.dessert,
        avgDrink: liveCafe.estimatedScores.drink,
        studyScore: Math.round((liveCafe.estimatedScores.noise + liveCafe.estimatedScores.outlets + liveCafe.estimatedScores.seats + 2 + 2) / 5 * 33.3),
        reviewCount: 0,
        aiSummary: liveCafe.aiSummary,
        createdBy: user.uid,
      };
      await addDoc(collection(db, 'cafes'), newCafe);
      // Remove from live results after adding
      setAiResult(prev => prev ? { ...prev, cafes: prev.cafes.filter(c => c.name !== liveCafe.name) } : null);
    } catch (error) {
      console.error("Error quick adding cafe", error);
    } finally {
      setAddingCafe(null);
    }
  };

  const filteredCafes = cafes.filter(cafe => {
    const matchesSearch = cafe.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         cafe.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto px-4 pb-20"
    >
      <AnimatePresence>
        {showLocationPrompt && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-minion-dark/50 backdrop-blur-md"
          >
            <div className="minion-card max-w-sm w-full p-8 text-center space-y-6">
              <div className="w-20 h-20 bg-minion-yellow rounded-full border-4 border-minion-dark mx-auto flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(51,51,51,1)]">
                <MapPin className="w-10 h-10 text-minion-dark" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-minion-dark uppercase italic">BA-NA-NA? 어디에 있어?</h3>
                <p className="text-gray-500 font-bold">근처의 완벽한 카공 명당을 찾으려면 위치 정보가 필요해!</p>
              </div>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={requestLocation}
                  className="minion-button-blue flex items-center justify-center space-x-2"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>동의하고 시작하기</span>
                </button>
                <button 
                  onClick={() => setShowLocationPrompt(false)}
                  className="text-xs font-black text-gray-400 uppercase tracking-widest hover:text-minion-blue transition-colors"
                >
                  나중에 할게 (POOPAYE)
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="text-center py-16 space-y-4">
        <motion.div 
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="mx-auto flex items-center justify-center"
        >
          <Logo size={100} />
        </motion.div>
        <h1 className="text-5xl font-black text-minion-dark uppercase tracking-tighter">
          카공<span className="text-minion-blue">메이트</span>
        </h1>
        <p className="text-lg text-gray-500 font-bold max-w-md mx-auto">
          미니언즈와 함께 나만의 완벽한 카공 명당을 찾아보세요!
        </p>
      </header>

      <div className="sticky top-20 z-40 bg-minion-light/80 backdrop-blur-md py-4 mb-12">
        <div className="flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto">
          <div className="relative flex-1 group">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 z-10">
              <Search className="text-minion-dark w-6 h-6 opacity-40 group-focus-within:opacity-100 group-focus-within:text-minion-blue transition-all" />
            </div>
            <input
              type="text"
              placeholder="강남역 조용한 카페..."
              className="minion-input pl-14 text-base sm:text-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAiSearch()}
            />
          </div>
          <button 
            onClick={handleAiSearch}
            disabled={aiLoading}
            className="minion-button-blue flex items-center justify-center space-x-2 disabled:opacity-50 whitespace-nowrap px-8"
          >
            {aiLoading ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            <span className="font-bold">AI 검색</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {aiResult && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="mb-16 bg-white border-4 border-minion-blue rounded-[2.5rem] p-8 shadow-[8px_8px_0px_0px_rgba(0,115,207,1)] space-y-8"
          >
            <div className="flex items-center justify-between border-b-4 border-dashed border-minion-blue/20 pb-4">
              <div className="flex items-center space-x-3 text-minion-blue">
                <Sparkles className="w-6 h-6" />
                <h3 className="text-3xl font-black uppercase">AI 미니언의 발견!</h3>
              </div>
              <button 
                onClick={() => setAiResult(null)}
                className="text-xs font-black text-minion-blue hover:underline uppercase"
              >
                닫기 (POOPAYE!)
              </button>
            </div>
            
            <div className="bg-blue-50 p-6 rounded-3xl border-2 border-minion-blue/20 relative">
              <div className="absolute -top-3 -left-3 text-2xl">📢</div>
              <p className="text-lg font-bold text-gray-700 leading-relaxed">
                {aiResult.narrative}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {aiResult.cafes.map((liveCafe, i) => (
                <div key={i} className="p-6 bg-gray-50 rounded-[2rem] border-4 border-minion-dark flex flex-col justify-between hover:bg-white transition-colors">
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xl font-black text-minion-dark uppercase leading-tight">{liveCafe.name}</h4>
                      <div className="minion-badge shrink-0">NEW</div>
                    </div>
                    <p className="text-xs text-gray-400 font-bold flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {liveCafe.address}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-xl border-2 border-gray-100">
                        <Battery className="w-4 h-4 text-minion-blue" />
                        <span className="text-[10px] font-black text-minion-dark uppercase">
                          콘센트: {liveCafe.estimatedScores.outlets === 1 ? '부족' : liveCafe.estimatedScores.outlets === 2 ? '보통' : '충분'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-xl border-2 border-gray-100">
                        <Users className="w-4 h-4 text-minion-blue" />
                        <span className="text-[10px] font-black text-minion-dark uppercase">
                          좌석: {liveCafe.estimatedScores.seats === 1 ? '적음' : liveCafe.estimatedScores.seats === 2 ? '보통' : '많음'}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm font-bold text-minion-blue bg-white p-3 rounded-xl border-2 border-minion-blue/10">
                      "{liveCafe.aiSummary}"
                    </p>
                  </div>
                  <button
                    onClick={() => quickAddCafe(liveCafe)}
                    disabled={addingCafe === liveCafe.name}
                    className="w-full py-3 bg-minion-yellow text-minion-dark border-4 border-minion-dark rounded-2xl font-black text-sm uppercase hover:bg-yellow-400 transition-all flex items-center justify-center space-x-2 shadow-[3px_3px_0px_0px_rgba(51,51,51,1)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5"
                  >
                    {addingCafe === liveCafe.name ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-3 border-minion-dark border-t-transparent rounded-full" />
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>내 리스트에 추가!</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-minion-dark uppercase">
            {user ? "나의 카페 리스트" : "추천 카페 리스트"}
          </h2>
          <div className="text-xs font-black text-gray-400 uppercase tracking-widest">
            {filteredCafes.length} {user ? "SAVED" : "FOUND"}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCafes.map((cafe, index) => (
            <motion.div
              key={cafe.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={`/cafe/${cafe.id}`} className="block group">
                <div className="minion-card overflow-hidden h-full flex flex-col">
                  <div className="relative h-48 bg-gray-100">
                    <img 
                      src={`https://picsum.photos/seed/${cafe.id}/600/400`} 
                      alt={cafe.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 right-3 bg-minion-yellow border-2 border-minion-dark px-3 py-1 rounded-full flex items-center space-x-1 shadow-[2px_2px_0px_0px_rgba(51,51,51,1)]">
                      <Star className="w-4 h-4 text-minion-dark fill-minion-dark" />
                      <span className="text-sm font-black text-minion-dark">{cafe.studyScore}</span>
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-4 flex-1 flex flex-col">
                    <div>
                      <h3 className="text-xl font-black text-minion-dark group-hover:text-minion-blue transition-colors uppercase italic leading-tight">{cafe.name}</h3>
                      <p className="text-xs text-gray-400 font-bold mt-1 truncate">{cafe.address}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="flex flex-col items-center p-2 bg-gray-50 rounded-xl border-2 border-gray-100">
                        <Volume2 className="w-4 h-4 text-gray-400 mb-1" />
                        <span className="text-[8px] text-gray-400 uppercase font-black">소음</span>
                        <span className="text-xs font-black text-minion-dark">
                          {cafe.avgNoise === 1 ? '조용' : cafe.avgNoise === 2 ? '보통' : '시끌'}
                        </span>
                      </div>
                      <div className="flex flex-col items-center p-2 bg-gray-50 rounded-xl border-2 border-gray-100">
                        <Cake className="w-4 h-4 text-gray-400 mb-1" />
                        <span className="text-[8px] text-gray-400 uppercase font-black">디저트</span>
                        <span className="text-xs font-black text-minion-dark">
                          {cafe.avgDessert === 1 ? '별로' : cafe.avgDessert === 2 ? '보통' : '꿀맛'}
                        </span>
                      </div>
                      <div className="flex flex-col items-center p-2 bg-gray-50 rounded-xl border-2 border-gray-100">
                        <CoffeeIcon className="w-4 h-4 text-gray-400 mb-1" />
                        <span className="text-[8px] text-gray-400 uppercase font-black">음료</span>
                        <span className="text-xs font-black text-minion-dark">
                          {cafe.avgDrink === 1 ? '별로' : cafe.avgDrink === 2 ? '보통' : '꿀맛'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {filteredCafes.length === 0 && !aiLoading && (
          <div className="text-center py-20 bg-white border-4 border-dashed border-gray-200 rounded-[3rem]">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-gray-200" />
            </div>
            <h3 className="text-2xl font-black text-gray-300 uppercase italic">리스트가 비어있어!</h3>
            <p className="text-gray-400 font-bold mt-2">위의 검색창에서 카페를 찾아 내 리스트에 추가해봐!</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
