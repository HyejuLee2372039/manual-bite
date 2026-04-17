import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, limit, onSnapshot, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../firebase';
import { Cafe, Review, UserProfile } from '../types';
import { Star, MapPin, ChevronLeft, Volume2, Battery, Users, Wifi, Clock, Plus, BarChart3, MessageSquare, User, Cake, Coffee as CoffeeIcon, Sparkles, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CafeDetailProps {
  user: UserProfile | null;
}

export default function CafeDetail({ user }: CafeDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchCafe = async () => {
      const cafeDoc = await getDoc(doc(db, 'cafes', id));
      if (cafeDoc.exists()) {
        setCafe({ id: cafeDoc.id, ...cafeDoc.data() } as Cafe);
      } else {
        navigate('/');
      }
      setLoading(false);
    };

    const q = query(collection(db, 'reviews'), where('cafeId', '==', id), orderBy('timestamp', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
      setReviews(reviewList);
    });

    fetchCafe();
    return () => unsubscribe();
  }, [id, navigate]);

  useEffect(() => {
    if (user && id) {
      setIsFavorited(user.favorites?.includes(id) || false);
    }
  }, [user, id]);

  const toggleFavorite = async () => {
    if (!user || !id) return;
    const userRef = doc(db, 'users', user.uid);
    try {
      if (isFavorited) {
        await updateDoc(userRef, {
          favorites: arrayRemove(id)
        });
        setIsFavorited(false);
      } else {
        await updateDoc(userRef, {
          favorites: arrayUnion(id)
        });
        setIsFavorited(true);
      }
    } catch (error) {
      console.error("Error toggling favorite", error);
    }
  };

  if (loading || !cafe) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="w-16 h-16 bg-minion-yellow rounded-full border-4 border-minion-dark flex items-center justify-center text-3xl"
        >
          🍌
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="max-w-6xl mx-auto px-4 pb-20 space-y-10"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/" className="p-3 bg-minion-yellow rounded-full border-4 border-minion-dark shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all">
            <ChevronLeft className="w-6 h-6 text-minion-dark" />
          </Link>
          <h2 className="text-4xl font-black text-minion-dark uppercase italic tracking-tighter">{cafe.name}</h2>
        </div>
        <button 
          onClick={toggleFavorite}
          className={`p-4 rounded-full border-4 border-minion-dark shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] transition-all flex items-center justify-center ${isFavorited ? 'bg-red-500 text-white' : 'bg-white text-gray-300'}`}
        >
          <Heart className={`w-8 h-8 ${isFavorited ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div className="relative h-[32rem] rounded-[3rem] overflow-hidden border-4 border-minion-dark shadow-[12px_12px_0px_0px_rgba(51,51,51,1)]">
            <img 
              src={`https://picsum.photos/seed/${cafe.id}/1200/800`} 
              alt={cafe.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-minion-dark/80 via-transparent to-transparent" />
            <div className="absolute bottom-10 left-10 text-white space-y-4">
              <div className="flex items-center space-x-3">
                <MapPin className="w-6 h-6 text-minion-yellow" />
                <span className="text-xl font-black italic">{cafe.address}</span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="bg-minion-yellow text-minion-dark border-4 border-minion-dark px-6 py-3 rounded-full flex items-center space-x-3 shadow-[4px_4px_0px_0px_rgba(51,51,51,1)]">
                  <Star className="w-6 h-6 fill-minion-dark" />
                  <span className="text-3xl font-black">{cafe.studyScore}</span>
                </div>
                <span className="text-white font-black uppercase italic tracking-widest">{cafe.reviewCount} REVIEWS</span>
              </div>
            </div>
          </div>

          {cafe.aiSummary && (
            <div className="bg-minion-blue rounded-[2.5rem] p-8 text-white border-4 border-minion-dark shadow-[8px_8px_0px_0px_rgba(51,51,51,1)] flex items-start space-x-6">
              <div className="w-16 h-16 bg-white rounded-full border-4 border-minion-dark flex items-center justify-center text-3xl shrink-0">
                🤖
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black italic uppercase flex items-center space-x-2">
                  <Sparkles className="w-5 h-5" />
                  <span>AI 미니언의 한줄평!</span>
                </h3>
                <p className="text-2xl font-black italic leading-tight">" {cafe.aiSummary} "</p>
              </div>
            </div>
          )}

          <div className="minion-card p-10 space-y-8">
            <div className="flex items-center space-x-3">
              <BarChart3 className="w-8 h-8 text-minion-blue" />
              <h3 className="text-3xl font-black text-minion-dark uppercase italic">카공 환경 상세 분석</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {[
                { icon: Volume2, label: '소음 정도', value: cafe.avgNoise, levels: ['조용함', '보통', '시끄러움'] },
                { icon: Battery, label: '콘센트 유무', value: cafe.avgOutlets, levels: ['부족함', '보통', '충분함'] },
                { icon: Users, label: '좌석 유형', value: cafe.avgSeats, levels: ['불편함', '보통', '편안함'] },
                { icon: Wifi, label: '와이파이 속도', value: cafe.avgWifi, levels: ['느림', '보통', '빠름'] },
                { icon: Clock, label: '체류 가능 시간', value: cafe.avgStayTime, levels: ['단시간', '보통', '장시간'] },
                { icon: Cake, label: '디저트 맛', value: cafe.avgDessert || 2, levels: ['별로', '보통', '꿀맛'] },
                { icon: CoffeeIcon, label: '음료 맛', value: cafe.avgDrink || 2, levels: ['별로', '보통', '꿀맛'] },
              ].map((item, i) => (
                <div key={i} className="space-y-4 p-6 bg-gray-50 rounded-3xl border-4 border-gray-100">
                  <div className="flex items-center space-x-2 text-gray-500">
                    <item.icon className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded-full border-2 border-minion-dark overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.value / 3) * 100}%` }}
                        className="h-full bg-minion-yellow"
                      />
                    </div>
                    <span className="block text-sm font-black text-minion-dark uppercase italic">{item.levels[Math.round(item.value) - 1]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-10">
          <div className="bg-minion-yellow rounded-[2.5rem] p-8 border-4 border-minion-dark shadow-[8px_8px_0px_0px_rgba(51,51,51,1)] space-y-6">
            <h3 className="text-2xl font-black text-minion-dark uppercase italic">혼잡도 예측</h3>
            <div className="space-y-4">
              {[
                { time: '오전 (09-12)', status: '매우 조용함', color: 'bg-green-500' },
                { time: '오후 (12-18)', status: '보통 / 혼잡', color: 'bg-red-500' },
                { time: '저녁 (18-22)', status: '조용함', color: 'bg-green-500' },
              ].map((slot, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white rounded-2xl border-4 border-minion-dark">
                  <span className="text-sm font-black uppercase">{slot.time}</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full border-2 border-minion-dark ${slot.color}`} />
                    <span className="text-sm font-black italic">{slot.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="minion-card p-8 space-y-6">
            <h3 className="text-2xl font-black text-minion-dark uppercase italic">위치 정보</h3>
            <div className="h-56 bg-gray-100 rounded-3xl border-4 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
              <div className="text-center space-y-2">
                <MapPin className="w-10 h-10 text-gray-300 mx-auto" />
                <span className="text-sm text-gray-400 font-black uppercase italic">MAP LOADING...</span>
              </div>
            </div>
            <button 
              className="w-full minion-button-blue text-lg uppercase italic tracking-widest"
              onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cafe.name + ' ' + cafe.address)}`, '_blank')}
            >
              Google Maps 보기
            </button>
          </div>

          <Link 
            to={`/review/${cafe.id}`}
            className="w-full minion-button-yellow text-2xl uppercase italic tracking-widest flex items-center justify-center space-x-3"
          >
            <Plus className="w-8 h-8" />
            <span>리뷰 쓰기</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
