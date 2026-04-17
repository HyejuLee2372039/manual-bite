import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, addDoc, collection, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { Cafe, UserProfile } from '../types';
import { ChevronLeft, Volume2, Battery, Users, Wifi, Clock, Send, Star, Cake, Coffee as CoffeeIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface ReviewFormProps {
  user: UserProfile;
}

export default function ReviewForm({ user }: ReviewFormProps) {
  const { cafeId } = useParams<{ cafeId: string }>();
  const navigate = useNavigate();
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    noise: 2,
    outlets: 2,
    seats: 2,
    wifi: 2,
    stayTime: 2,
    dessert: 2,
    drink: 2,
    comment: '',
  });

  useEffect(() => {
    if (!cafeId) return;
    const fetchCafe = async () => {
      const cafeDoc = await getDoc(doc(db, 'cafes', cafeId));
      if (cafeDoc.exists()) {
        setCafe({ id: cafeDoc.id, ...cafeDoc.data() } as Cafe);
      } else {
        navigate('/');
      }
    };
    fetchCafe();
  }, [cafeId, navigate]);

  const generateAiSummary = async (newComment: string) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Based on this new review comment: "${newComment}", and the cafe's current context, generate a one-line summary (max 30 characters) in Korean that captures the vibe of this cafe for studying.`,
      });
      return response.text.trim().replace(/"/g, '');
    } catch (error) {
      return "카공하기 좋은 곳이에요!";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cafeId || submitting) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        cafeId,
        ...formData,
        timestamp: serverTimestamp(),
      });

      const newAiSummary = await generateAiSummary(formData.comment);

      const cafeRef = doc(db, 'cafes', cafeId);
      await updateDoc(cafeRef, {
        reviewCount: increment(1),
        aiSummary: newAiSummary,
      });

      await updateDoc(doc(db, 'users', user.uid), {
        contributionCount: increment(1),
      });

      navigate(`/cafe/${cafeId}`);
    } catch (error) {
      console.error("Error submitting review", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!cafe) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto space-y-8 pb-20"
    >
      <div className="flex items-center space-x-4">
        <Link to={`/cafe/${cafeId}`} className="p-3 bg-minion-yellow rounded-full border-4 border-minion-dark shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all">
          <ChevronLeft className="w-6 h-6 text-minion-dark" />
        </Link>
        <h2 className="text-3xl font-black text-minion-dark uppercase italic tracking-tight">바나나! 리뷰 쓰기</h2>
      </div>

      <div className="minion-card p-8 space-y-8">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-3xl border-4 border-minion-dark overflow-hidden">
            <img src={`https://picsum.photos/seed/${cafeId}/200/200`} alt={cafe.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-minion-dark uppercase italic">{cafe.name}</h3>
            <p className="text-gray-500 font-bold">{cafe.address}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {[
              { label: '소음 정도', key: 'noise', icon: Volume2, options: ['조용함', '보통', '시끄러움'] },
              { label: '콘센트', key: 'outlets', icon: Battery, options: ['부족함', '보통', '넉넉함'] },
              { label: '좌석 편의', key: 'seats', icon: Users, options: ['불편함', '보통', '편안함'] },
              { label: '와이파이', key: 'wifi', icon: Wifi, options: ['느림', '보통', '빠름'] },
              { label: '체류 시간', key: 'stayTime', icon: Clock, options: ['짧음', '보통', '길게가능'] },
              { label: '디저트 맛', key: 'dessert', icon: Cake, options: ['별로', '보통', '꿀맛'] },
              { label: '음료 맛', key: 'drink', icon: CoffeeIcon, options: ['별로', '보통', '꿀맛'] },
            ].map((item) => (
              <div key={item.key} className="space-y-3">
                <div className="flex items-center space-x-2 text-minion-dark">
                  <item.icon className="w-5 h-5" />
                  <span className="font-black uppercase italic">{item.label}</span>
                </div>
                <div className="flex bg-gray-100 p-1.5 rounded-2xl border-4 border-minion-dark">
                  {item.options.map((opt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, [item.key]: i + 1 }))}
                      className={`flex-1 py-2 px-1 text-xs font-black rounded-xl transition-all ${
                        (formData as any)[item.key] === i + 1 
                          ? 'bg-minion-yellow text-minion-dark shadow-sm' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <label className="block text-lg font-black text-minion-dark uppercase italic">상세 리뷰 (미니언즈에게 알려줘!)</label>
            <textarea
              required
              placeholder="카페 분위기는 어땠어? 공부하기 좋았어? 바나나 먹고 싶어?"
              className="minion-input min-h-[150px] resize-none"
              value={formData.comment}
              onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full minion-button-yellow text-2xl uppercase tracking-widest flex items-center justify-center space-x-3 disabled:opacity-50"
          >
            {submitting ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-4 border-minion-dark border-t-transparent rounded-full" />
            ) : (
              <>
                <Send className="w-8 h-8" />
                <span>리뷰 완료! 바나나!</span>
              </>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
