import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { ChevronLeft, MapPin, Coffee, Send, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeCafeForRegistration } from '../services/geminiService';

interface AddCafeProps {
  user: UserProfile;
}

export default function AddCafe({ user }: AddCafeProps) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    notes: '',
  });

  const handleAnalyze = async () => {
    if (!formData.name || !formData.address) return;
    setAnalyzing(true);
    try {
      const result = await analyzeCafeForRegistration(formData.name, formData.address);
      setAnalysisResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const scores = analysisResult?.scores || {
        noise: 2, outlets: 2, seats: 2, wifi: 2, stayTime: 2, dessert: 2, drink: 2
      };

      const docRef = await addDoc(collection(db, 'cafes'), {
        name: formData.name,
        address: formData.address,
        notes: formData.notes,
        location: { lat: 37.5665, lng: 126.9780 }, // Default
        avgNoise: scores.noise,
        avgOutlets: scores.outlets,
        avgSeats: scores.seats,
        avgWifi: scores.wifi,
        avgStayTime: scores.stayTime,
        avgDessert: scores.dessert,
        avgDrink: scores.drink,
        aiSummary: analysisResult?.aiSummary || "새로 등록된 카페입니다!",
        studyScore: 60,
        reviewCount: 0,
      });
      navigate(`/cafe/${docRef.id}`);
    } catch (error) {
      console.error("Error adding cafe", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto space-y-8 pb-20"
    >
      <div className="flex items-center space-x-4">
        <Link to="/" className="p-3 bg-minion-yellow rounded-full border-4 border-minion-dark shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all">
          <ChevronLeft className="w-6 h-6 text-minion-dark" />
        </Link>
        <h2 className="text-3xl font-black text-minion-dark uppercase tracking-tight">바나나! 카페 등록</h2>
      </div>

      <div className="bg-minion-blue rounded-[2.5rem] p-8 text-white border-4 border-minion-dark shadow-[8px_8px_0px_0px_rgba(51,51,51,1)] relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <h3 className="text-2xl font-black italic">BELLO! 새로운 카페를 알려줘!</h3>
          <p className="text-blue-100 font-bold">
            구글 지도에서 확인하고 AI가 자동으로 분석해줄게!
          </p>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-20 rotate-12">
          <Coffee className="w-32 h-32" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="minion-card p-8 space-y-6">
          <div className="space-y-4">
            <label className="block text-lg font-black text-minion-dark uppercase">카페 이름</label>
            <div className="relative">
              <Coffee className="absolute left-4 top-1/2 -translate-y-1/2 text-minion-dark w-6 h-6" />
              <input
                required
                type="text"
                placeholder="예: 스타벅스 강남점"
                className="minion-input pl-12"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-lg font-black text-minion-dark uppercase">상세 주소</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-minion-dark w-6 h-6" />
              <input
                required
                type="text"
                placeholder="예: 서울특별시 강남구..."
                className="minion-input pl-12"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing || !formData.name || !formData.address}
            className="w-full minion-button-blue flex items-center justify-center space-x-3 disabled:opacity-50"
          >
            {analyzing ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-6 h-6 border-4 border-white border-t-transparent rounded-full" />
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                <span>구글 지도 확인 & AI 분석</span>
              </>
            )}
          </button>

          <AnimatePresence>
            {analysisResult && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl border-4 flex items-start space-x-3 ${analysisResult.exists ? 'bg-green-50 border-green-500 text-green-700' : 'bg-red-50 border-red-500 text-red-700'}`}
              >
                {analysisResult.exists ? <CheckCircle2 className="w-6 h-6 shrink-0" /> : <AlertCircle className="w-6 h-6 shrink-0" />}
                <div>
                  <p className="font-black">{analysisResult.exists ? '구글 지도 확인 완료!' : '지도를 찾을 수 없지만 등록할 수 있어!'}</p>
                  <p className="text-sm font-bold opacity-80">{analysisResult.aiSummary}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            <label className="block text-lg font-black text-minion-dark uppercase">추천 이유 / 참고할 점</label>
            <textarea
              placeholder="이 카페를 추천하는 이유나 꿀팁을 적어줘! (예: 2층 창가 자리가 명당이야)"
              className="minion-input min-h-[120px] resize-none"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            />
          </div>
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
              <span>바나나! 등록하기</span>
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}
