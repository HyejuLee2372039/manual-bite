/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth, db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from './types';
import Home from './pages/Home';
import CafeDetail from './pages/CafeDetail';
import ReviewForm from './pages/ReviewForm';
import AddCafe from './pages/AddCafe';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import Brand from './pages/Brand';
import Navbar from './components/Navbar';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ uid: firebaseUser.uid, ...userDoc.data() } as UserProfile);
        } else {
          const newUser: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || (firebaseUser.isAnonymous ? 'Guest' : 'User'),
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL,
            studyStyle: 'neutral',
            contributionCount: 0,
            isAnonymous: firebaseUser.isAnonymous,
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
          setUser(newUser);
        }
      } else {
        // Sign in anonymously if no user is present
          try {
            await signInAnonymously(auth);
          } catch (error: any) {
            console.error("Error signing in anonymously:", error);
            if (error.code === 'auth/admin-restricted-operation') {
              console.warn("Anonymous authentication is disabled in Firebase Console. Please enable it in the 'Authentication' -> 'Sign-in method' tab.");
            }
          }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
        <Navbar user={user} />
        <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home user={user} />} />
              <Route path="/cafe/:id" element={<CafeDetail user={user} />} />
              <Route path="/brand" element={<Brand />} />
              <Route 
                path="/add-cafe" 
                element={user ? <AddCafe user={user} /> : <Navigate to="/auth" />} 
              />
              <Route 
                path="/review/:cafeId" 
                element={user ? <ReviewForm user={user} /> : <Navigate to="/auth" />} 
              />
              <Route 
                path="/profile" 
                element={user ? <Profile user={user} /> : <Navigate to="/auth" />} 
              />
              <Route path="/auth" element={user && !user.isAnonymous ? <Navigate to="/" /> : <Auth />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}
