import { useState } from 'react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Home from './components/Home';
import PatternDetail from './components/PatternDetail';
import Editor from './components/Editor';
import LearnPage from './components/LearnPage';
import Profile from './components/Profile';
import EditProfile from './components/EditProfile';
import Login from './components/Login';
import MyWorks from './components/MyWorks';
import MyCreations from './components/MyCreations';
import AdminPage from './components/Admin/AdminPage';
import SplashScreen from './components/SplashScreen';
import Onboarding from './components/Onboarding';
import { ThemeProvider } from './lib/ThemeContext';
import { ViewState, Pattern, UserProfile } from './types';

type StartupPhase = 'splash' | 'onboarding' | 'login' | 'app';

const ONBOARDING_DONE_KEY = 'guanwen_onboarding_done';
const hasSeenOnboarding = () => localStorage.getItem(ONBOARDING_DONE_KEY) === 'true';

export default function App() {
  const [startupPhase, setStartupPhase] = useState<StartupPhase>('splash');
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Splash always shows for 1.5s, then determine next step
  const handleSplashComplete = () => {
    setStartupPhase(hasSeenOnboarding() ? 'login' : 'onboarding');
  };

  const handleOnboardingComplete = () => {
    localStorage.setItem(ONBOARDING_DONE_KEY, 'true');
    setStartupPhase('login');
  };

  const handleOnboardingSkip = () => {
    localStorage.setItem(ONBOARDING_DONE_KEY, 'true');
    setStartupPhase('login');
  };

  const handleLoginSuccess = () => {
    setStartupPhase('app');
    setCurrentView('home');
  };

  const handleLoginBack = () => {
    setStartupPhase('app');
    setCurrentView('home');
  };

  const handleSelectPattern = (pattern: Pattern) => {
    setSelectedPattern(pattern);
    setCurrentView('detail');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedPattern(null);
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view as ViewState);
  };

  const handleEditProfileSave = (updated: UserProfile) => {
    setUserProfile(updated);
  };

  // Startup phases
  if (startupPhase === 'splash') {
    return (
      <ThemeProvider>
        <SplashScreen onComplete={handleSplashComplete} />
      </ThemeProvider>
    );
  }

  if (startupPhase === 'onboarding') {
    return (
      <ThemeProvider>
        <Onboarding onComplete={handleOnboardingComplete} onSkip={handleOnboardingSkip} />
      </ThemeProvider>
    );
  }

  if (startupPhase === 'login') {
    return (
      <ThemeProvider>
        <Login onBack={handleLoginBack} onLoginSuccess={handleLoginSuccess} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-on-surface font-body transition-colors duration-300">
        <Header />
        
        <div className="pb-24">
          {currentView === 'home' && <Home onSelectPattern={handleSelectPattern} />}
          {currentView === 'detail' && selectedPattern && <PatternDetail pattern={selectedPattern} onBack={handleBackToHome} />}
          {currentView === 'editor' && <Editor />}
          {currentView === 'learn' && <LearnPage onNavigate={handleNavigate} />}
          {currentView === 'profile' && (
            <Profile 
              onNavigate={handleNavigate} 
              userData={userProfile} 
              onUserUpdate={(u: UserProfile) => setUserProfile(u)} 
            />
          )}
          {currentView === 'editProfile' && (
            <EditProfile 
              user={userProfile || { id: '', email: '', nickname: null, avatar_url: null, bio: null, gender: null, birthday: null, privacy_gender: true, privacy_birthday: true, privacy_bio: true, created_at: '' } as UserProfile}
              onBack={() => setCurrentView('profile')}
              onSave={handleEditProfileSave}
            />
          )}
          {currentView === 'login' && <Login onBack={() => setCurrentView('profile')} onLoginSuccess={() => setCurrentView('profile')} />}
          {currentView === 'myLikes' && <MyWorks type="likes" onBack={() => setCurrentView('profile')} />}
          {currentView === 'myCollections' && <MyWorks type="collections" onBack={() => setCurrentView('profile')} />}
          {currentView === 'myCreations' && <MyCreations onBack={() => setCurrentView('profile')} onEdit={() => setCurrentView('editor')} />}
          {currentView === 'admin' && <AdminPage onBack={() => setCurrentView('profile')} />}
        </div>

        <BottomNav currentView={currentView} onViewChange={(v) => setCurrentView(v)} />
      </div>
    </ThemeProvider>
  );
}