import { useNavigate } from 'react-router-dom';
import { signInWithGoogle } from '../firebase';
import { Coffee, LogIn } from 'lucide-react';
import { motion } from 'motion/react';

export default function Auth() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="minion-card max-w-sm w-full p-10 text-center space-y-8"
      >
        <div className="space-y-6">
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="w-24 h-24 bg-minion-yellow rounded-full border-4 border-minion-dark mx-auto flex items-center justify-center text-5xl shadow-[4px_4px_0px_0px_rgba(51,51,51,1)]"
          >
            🍌
          </motion.div>
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-minion-dark uppercase italic tracking-tighter">BELLO!</h2>
            <p className="text-gray-500 font-bold text-sm">미니언즈와 함께 나만의 카공 카페를 찾아보세요!</p>
          </div>
        </div>

        <button
          onClick={handleLogin}
          className="w-full minion-button-blue flex items-center justify-center space-x-4 text-lg"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 bg-white rounded-full p-1" />
          <span className="uppercase tracking-widest italic">구글로 시작하기</span>
        </button>

        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest italic">
          POOPAYE! (WELCOME!)
        </p>
      </motion.div>
    </div>
  );
}
