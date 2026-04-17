import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Logo } from '../components/Logo';
import { GoogleGenAI } from "@google/genai";

export default function Brand() {
  const [generatedLogo, setGeneratedLogo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateAILogo = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: "A professional and cute logo for a company named 'Kagong Mate' (카공메이트). The logo should symbolize 'Cafe' and 'Study'. A friendly yellow coffee cup character holding a book. Minimalist vector style, flat design, clean lines. Primary colors: Minion Yellow (#FCE029) and Deep Blue (#0073CF). High resolution, white background, centered.",
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
          },
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setGeneratedLogo(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (error) {
      console.error("Error generating logo:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-4 py-12 space-y-12"
    >
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-black text-minion-dark uppercase tracking-tighter">
          카공메이트 <span className="text-minion-blue">브랜드 아이덴티티</span>
        </h1>
        <p className="text-gray-500 font-bold">
          회사의 비전과 가치를 담은 공식 로고와 디자인 가이드라인입니다.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="minion-card p-8 flex flex-col items-center justify-center space-y-6">
          <h3 className="text-xl font-black uppercase italic">공식 SVG 로고</h3>
          <Logo size={150} />
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-gray-500">웹 및 앱 서비스용 벡터 로고</p>
            <p className="text-xs text-gray-400 leading-relaxed">
              친근한 커피 컵 캐릭터가 미소 짓는 모습은 카페에서의 즐거운 공부 경험을 상징합니다. 
              노란색은 에너지와 집중력을, 파란색은 신뢰와 차분함을 나타냅니다.
            </p>
          </div>
        </div>

        <div className="minion-card p-8 flex flex-col items-center justify-center space-y-6">
          <h3 className="text-xl font-black uppercase italic">AI 생성 브랜드 에셋</h3>
          {generatedLogo ? (
            <img src={generatedLogo} alt="AI Generated Logo" className="w-40 h-40 rounded-2xl border-4 border-minion-dark shadow-lg" />
          ) : (
            <div className="w-40 h-40 bg-gray-100 rounded-2xl border-4 border-dashed border-gray-300 flex items-center justify-center">
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-4 border-minion-blue border-t-transparent rounded-full" />
              ) : (
                <p className="text-[10px] font-black text-gray-400 uppercase text-center px-4">로고 생성 버튼을 눌러보세요</p>
              )}
            </div>
          )}
          <button 
            onClick={generateAILogo}
            disabled={loading}
            className="minion-button-yellow w-full disabled:opacity-50"
          >
            {loading ? "생성 중..." : "AI 로고 생성하기"}
          </button>
        </div>
      </section>

      <section className="minion-card p-8 space-y-6">
        <h3 className="text-2xl font-black uppercase italic border-b-4 border-minion-yellow pb-2 inline-block">디자인 원칙</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h4 className="font-black text-minion-blue uppercase">Friendly</h4>
            <p className="text-sm text-gray-600 font-medium">사용자에게 친구처럼 다가가는 친근한 디자인</p>
          </div>
          <div className="space-y-2">
            <h4 className="font-black text-minion-blue uppercase">Clean</h4>
            <p className="text-sm text-gray-600 font-medium">정보를 명확하게 전달하는 깔끔한 레이아웃</p>
          </div>
          <div className="space-y-2">
            <h4 className="font-black text-minion-blue uppercase">Energetic</h4>
            <p className="text-sm text-gray-600 font-medium">공부의 의욕을 북돋아주는 활기찬 색상 대비</p>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
