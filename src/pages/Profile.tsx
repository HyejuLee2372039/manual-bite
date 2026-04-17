import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { User, Mail, Award, Settings, Check, LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

interface ProfileProps {
  user: UserProfile;
}

export default function Profile({ user }: ProfileProps) {
  const [studyStyle, setStudyStyle] = useState(user.studyStyle);
  const [saving, setSaving] = useState(false);

  const handleUpdateStyle = async (newStyle: string) => {
    setStudyStyle(newStyle);
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        studyStyle: newStyle,
      });
    } catch (error) {
      console.error("Error updating study style", error);
    } finally {
      setSaving(false);
    }
  };

  const styles = [
    { id: 'quiet', label: '조용한 환경 선호', description: '독서실 같은 분위기를 좋아해요.', icon: '🤫' },
    { id: 'neutral', label: '적당한 소음 선호', description: '백색소음이 있어야 집중이 잘 돼요.', icon: '☕' },
    { id: 'active', label: '활기찬 환경 선호', description: '사람들이 북적이는 곳이 좋아요.', icon: '🎵' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-12 pb-20"
    >
      {user.isAnonymous && (
        <div className="bg-minion-yellow/20 border-4 border-minion-yellow p-6 rounded-[2rem] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="text-3xl">🍌</div>
            <div>
              <p className="font-black text-minion-dark uppercase">게스트 모드로 이용 중입니다!</p>
              <p className="text-sm font-bold text-gray-500">구글로 로그인하면 활동 내역을 영구적으로 보관할 수 있어요.</p>
            </div>
          </div>
          <Link to="/auth" className="minion-button-blue flex items-center space-x-2 whitespace-nowrap">
            <LogIn className="w-5 h-5" />
            <span>구글 로그인</span>
          </Link>
        </div>
      )}

      <header className="flex flex-col md:flex-row items-center md:items-start gap-8 py-8 border-b-4 border-minion-dark/10">
        <div className="w-32 h-32 bg-minion-blue rounded-[2rem] border-4 border-minion-dark flex items-center justify-center shadow-[8px_8px_0px_0px_rgba(51,51,51,1)] relative">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || 'User'} className="w-full h-full object-cover rounded-[1.5rem]" referrerPolicy="no-referrer" />
          ) : (
            <User className="text-white w-16 h-16" />
          )}
          <div className="absolute -bottom-2 -right-2 bg-minion-yellow p-2 rounded-xl border-4 border-minion-dark shadow-md">
            <Award className="w-6 h-6 text-minion-dark" />
          </div>
        </div>
        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-minion-dark uppercase tracking-tighter italic">{user.displayName || '사용자'}</h1>
            <div className="flex items-center justify-center md:justify-start space-x-2 text-gray-500">
              <Mail className="w-4 h-4" />
              <span className="text-sm font-bold">{user.email || '이메일 없음 (게스트)'}</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <div className="px-4 py-2 bg-minion-yellow rounded-2xl flex items-center space-x-2 border-4 border-minion-dark shadow-[3px_3px_0px_0px_rgba(51,51,51,1)]">
              <Award className="w-4 h-4 text-minion-dark" />
              <span className="text-sm font-black uppercase italic">기여도: {user.contributionCount}회</span>
            </div>
            <div className="px-4 py-2 bg-white rounded-2xl flex items-center space-x-2 border-4 border-minion-dark shadow-[3px_3px_0px_0px_rgba(51,51,51,1)]">
              <Settings className="w-4 h-4 text-minion-dark" />
              <span className="text-sm font-black uppercase italic">LV. {Math.floor(user.contributionCount / 5) + 1}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-minion-blue rounded-xl border-4 border-minion-dark flex items-center justify-center shadow-md">
                <Check className="text-white w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-minion-dark uppercase italic">나의 카공 스타일</h2>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {styles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => handleUpdateStyle(style.id)}
                  className={`flex items-center justify-between p-6 rounded-[2rem] border-4 transition-all group ${
                    studyStyle === style.id 
                      ? 'bg-minion-yellow border-minion-dark text-minion-dark shadow-[6px_6px_0px_0px_rgba(51,51,51,1)]' 
                      : 'bg-white border-minion-dark/10 hover:border-minion-yellow'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-2xl border-4 border-minion-dark flex items-center justify-center text-2xl ${
                      studyStyle === style.id ? 'bg-white' : 'bg-gray-50 group-hover:bg-minion-yellow/20 transition-colors'
                    }`}>
                      {style.icon}
                    </div>
                    <div className="text-left">
                      <h4 className="font-black uppercase">{style.label}</h4>
                      <p className={`text-xs font-bold ${studyStyle === style.id ? 'text-minion-dark/60' : 'text-gray-500'}`}>
                        {style.description}
                      </p>
                    </div>
                  </div>
                  {studyStyle === style.id && <Check className="w-6 h-6" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-minion-dark rounded-xl border-4 border-minion-dark flex items-center justify-center shadow-md">
                <Award className="text-white w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-minion-dark uppercase italic">나의 활동 배지</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: '첫 리뷰', icon: '🌱', active: user.contributionCount >= 1 },
                { label: '리뷰어', icon: '📝', active: user.contributionCount >= 5 },
                { label: '공간 탐험가', icon: '🧭', active: user.contributionCount >= 10 },
                { label: '카공 마스터', icon: '👑', active: user.contributionCount >= 20 },
              ].map((badge, i) => (
                <div 
                  key={i} 
                  className={`p-6 rounded-[2rem] border-4 flex flex-col items-center space-y-3 transition-all ${
                    badge.active 
                      ? 'bg-white border-minion-dark shadow-[4px_4px_0px_0px_rgba(51,51,51,1)]' 
                      : 'bg-gray-50 border-minion-dark/10 opacity-40 grayscale'
                  }`}
                >
                  <span className="text-4xl">{badge.icon}</span>
                  <span className="text-[10px] font-black text-minion-dark uppercase tracking-widest">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-minion-dark rounded-[2.5rem] p-8 text-white space-y-6 shadow-[8px_8px_0px_0px_rgba(0,115,207,1)]">
            <h3 className="text-xl font-black uppercase italic">활동 통계</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white/10 rounded-2xl border-2 border-white/5">
                <span className="text-sm font-bold text-gray-400 uppercase">작성한 리뷰</span>
                <span className="text-xl font-black italic">{user.contributionCount}개</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/10 rounded-2xl border-2 border-white/5">
                <span className="text-sm font-bold text-gray-400 uppercase">도움 받은 사람</span>
                <span className="text-xl font-black italic">{user.contributionCount * 12}명</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/10 rounded-2xl border-2 border-white/5">
                <span className="text-sm font-bold text-gray-400 uppercase">활동 순위</span>
                <span className="text-xl font-black italic">상위 12%</span>
              </div>
            </div>
          </div>

          <div className="minion-card p-8 space-y-6">
            <h3 className="text-xl font-black text-minion-dark uppercase italic">도움말</h3>
            <div className="space-y-4">
              <p className="text-sm text-gray-500 font-bold leading-relaxed">
                리뷰를 작성할수록 더 많은 카페의 상세 정보를 열람할 수 있는 권한이 부여됩니다.
              </p>
              <div className="p-4 bg-minion-yellow/20 rounded-2xl border-2 border-minion-yellow">
                <p className="text-xs font-bold text-minion-dark leading-relaxed">
                  현재 {user.contributionCount}개의 리뷰를 작성하셨습니다. 5개 이상 작성 시 '리뷰어' 배지를 획득합니다!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
