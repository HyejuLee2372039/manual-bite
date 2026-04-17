import { Link, useNavigate } from 'react-router-dom';
import { Coffee, User, LogIn, LogOut, MapPin, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';
import { logout } from '../firebase';
import { Logo } from './Logo';

interface NavbarProps {
  user: UserProfile | null;
}

export default function Navbar({ user }: NavbarProps) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-minion-yellow border-b-4 border-minion-dark px-4 py-2">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Link to="/" className="flex items-center space-x-3 group">
            <Logo size={40} className="group-hover:rotate-12 transition-transform" />
            <span className="text-xl font-black text-minion-dark uppercase tracking-tighter">카공메이트</span>
          </Link>
          <Link to="/brand" className="hidden md:flex items-center space-x-1 text-xs font-black text-minion-dark/60 hover:text-minion-blue uppercase transition-colors">
            <Sparkles className="w-3 h-3" />
            <span>브랜드</span>
          </Link>
        </div>

        <div className="flex items-center space-x-4">
          {user && !user.isAnonymous ? (
            <div className="flex items-center space-x-4">
              <Link to="/profile" className="flex items-center space-x-2 group">
                <div className="w-9 h-9 rounded-full border-4 border-minion-dark overflow-hidden bg-white">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'User'} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-minion-blue text-white">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <span className="hidden sm:block font-black text-minion-dark group-hover:text-minion-blue transition-colors uppercase text-sm">{user.displayName}</span>
              </Link>
              <button 
                onClick={handleLogout}
                className="p-2 text-minion-dark hover:text-red-600 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <Link 
              to="/auth" 
              className="minion-button-blue !py-1.5 !px-5 flex items-center space-x-2 text-xs"
            >
              <LogIn className="w-4 h-4" />
              <span className="font-black uppercase">로그인</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
