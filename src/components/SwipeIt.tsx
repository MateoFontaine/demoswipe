"use client";

import { useState, useEffect, useRef } from "react";
import {
  Menu,
  Rocket,
  X,
  Heart,
  Check,
  XCircle,
  ChevronRight,
  Pizza,
  UtensilsCrossed,
  Coffee,
  Wine,
  Cake,
  IceCream,
  Crown,
  PartyPopper,
  User,
  UserCircle,
  Ghost,
  Smile,
  Star,
  Zap,
  Sparkles,
  Trophy,
  RotateCcw,
} from "lucide-react";

// Types
type Screen = "splash" | "host" | "onboarding" | "voting" | "results" | "suddenDeath";
type Avatar = "user" | "user-circle" | "ghost" | "smile" | "star" | "zap";

interface Option {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  imageUrl: string;
  votes: number; // Simulated votes
}

interface Voter {
  name: string;
  avatar: Avatar;
}

// Avatar components mapping
const avatarIcons: Record<Avatar, React.ReactNode> = {
  user: <User className="w-8 h-8" />,
  "user-circle": <UserCircle className="w-8 h-8" />,
  ghost: <Ghost className="w-8 h-8" />,
  smile: <Smile className="w-8 h-8" />,
  star: <Star className="w-8 h-8" />,
  zap: <Zap className="w-8 h-8" />,
};

// Option icons mapping
const optionIcons: Record<string, React.ReactNode> = {
  pizza: <Pizza className="w-16 h-16 text-orange-400" />,
  sushi: <UtensilsCrossed className="w-16 h-16 text-rose-400" />,
  coffee: <Coffee className="w-16 h-16 text-amber-400" />,
  wine: <Wine className="w-16 h-16 text-purple-400" />,
  cake: <Cake className="w-16 h-16 text-pink-400" />,
  icecream: <IceCream className="w-16 h-16 text-cyan-400" />,
};

// Default options (fallback)
const defaultOptions: Option[] = [
  {
    id: 1,
    title: "Noche de Pizza",
    description: "Pizza artesanal italiana con ingredientes frescos",
    icon: optionIcons.pizza,
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=600&fit=crop&q=80",
    votes: 0,
  },
  {
    id: 2,
    title: "Bar de Sushi",
    description: "Sushi premium con los mejores rolls de la ciudad",
    icon: optionIcons.sushi,
    imageUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&h=600&fit=crop&q=80",
    votes: 0,
  },
  {
    id: 3,
    title: "Café & Brunch",
    description: "Desayunos especiales y café de especialidad",
    icon: optionIcons.coffee,
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=600&fit=crop&q=80",
    votes: 0,
  },
];

// Generate random voters for demo
function generateMockVoters(nickname: string, userAvatar: Avatar): Voter[] {
  const names = ["Carlos", "María", "Pedro", "Ana"];
  const avatars: Avatar[] = ["user", "user-circle", "ghost", "smile", "star", "zap"];
  
  return [
    { name: nickname, avatar: userAvatar },
    ...names.slice(0, 3).map((name, i) => ({
      name,
      avatar: avatars.filter(a => a !== userAvatar)[i % 5],
    })),
  ];
}

// Header Components
function HostHeader() {
  return (
    <header className="flex items-center justify-between px-4 py-3">
      <button className="p-2 rounded-full hover:bg-white/10 transition-colors">
        <Menu className="w-6 h-6 text-white" />
      </button>
      <h1 className="text-2xl font-bold text-cyan-400">SwipeIt</h1>
      <button className="p-2 rounded-full hover:bg-white/10 transition-colors">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600" />
      </button>
    </header>
  );
}

function OnboardingHeader() {
  return (
    <header className="flex items-center justify-between px-4 py-3">
      <div className="w-10" />
      <span className="text-sm font-medium text-white/80">Bienvenido Invitado</span>
      <h1 className="text-xl font-bold text-cyan-400">SwipeIt</h1>
    </header>
  );
}

function VotingHeader({ current, total }: { current: number; total: number }) {
  return (
    <header className="px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400" />
          </div>
          <span className="text-sm font-medium text-cyan-400">Sesión en vivo</span>
        </div>
        <span className="text-sm font-medium text-white/80">
          {current} de {total} decisiones
        </span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-teal-400 rounded-full transition-all duration-500"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </header>
  );
}

// Tinder-style Swipe Card Component
function SwipeCard({
  option,
  onSwipe,
}: {
  option: Option;
  onSwipe: () => void;
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [exitDirection, setExitDirection] = useState<"left" | "right" | "up" | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const SWIPE_THRESHOLD = 100;

  // Cleanup
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Reset on new option (triggered by key change)
  useEffect(() => {
    setPosition({ x: 0, y: 0 });
    setRotation(0);
    setIsExiting(false);
    setExitDirection(null);
  }, [option.id]);

  const handleStart = (clientX: number, clientY: number) => {
    if (isExiting) return;
    setIsDragging(true);
    setStartPos({ x: clientX, y: clientY });
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging || isExiting) return;
    
    const deltaX = clientX - startPos.x;
    const deltaY = clientY - startPos.y;
    
    setPosition({ x: deltaX, y: deltaY });
    setRotation(deltaX * 0.05);
  };

  const handleEnd = () => {
    if (isExiting) return;
    setIsDragging(false);
    
    const { x, y } = position;
    
    if (y < -SWIPE_THRESHOLD && Math.abs(y) > Math.abs(x)) {
      exitCard("up");
    } else if (x > SWIPE_THRESHOLD) {
      exitCard("right");
    } else if (x < -SWIPE_THRESHOLD) {
      exitCard("left");
    } else {
      // Snap back
      setPosition({ x: 0, y: 0 });
      setRotation(0);
    }
  };

  const exitCard = (direction: "left" | "right" | "up") => {
    setIsExiting(true);
    setExitDirection(direction);
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      onSwipe();
    }, 200);
  };

  // Overlay opacity based on drag distance
  const getOverlay = () => {
    const { x, y } = position;
    
    if (y < -60 && Math.abs(y) > Math.abs(x)) {
      return { opacity: Math.min(Math.abs(y) / 200, 1), label: "LIKE", color: "violet" as const };
    }
    if (x > 60) {
      return { opacity: Math.min(x / 200, 1), label: "OK", color: "cyan" as const };
    }
    if (x < -60) {
      return { opacity: Math.min(Math.abs(x) / 200, 1), label: "NOPE", color: "red" as const };
    }
    return { opacity: 0, label: "", color: null as null };
  };

  const overlay = getOverlay();
  
  const getExitTransform = () => {
    if (exitDirection === "left") return "translateX(-200%) rotate(-30deg)";
    if (exitDirection === "right") return "translateX(200%) rotate(30deg)";
    if (exitDirection === "up") return "translateY(-200%)";
    return "";
  };

  return (
    <div className="relative w-full max-w-sm mx-auto">
      {/* Card */}
      <div
        className="relative select-none"
        style={{
          transform: isExiting 
            ? getExitTransform()
            : `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`,
          transition: isExiting 
            ? "transform 0.2s ease-out" 
            : isDragging 
            ? "none" 
            : "transform 0.2s ease-out",
        }}
        onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={handleEnd}
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
      >
        {/* Image Card */}
        <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-2xl cursor-grab active:cursor-grabbing">
          <div className="relative h-80 bg-black/20">
            <img
              src={option.imageUrl}
              alt={option.title}
              className="w-full h-full object-cover"
              draggable={false}
            />
            
            {/* Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            
            {/* Overlay Labels */}
            {overlay.opacity > 0 && (
              <div 
                className={`absolute inset-0 flex items-center justify-center ${
                  overlay.color === "violet" ? "bg-violet-500/40" :
                  overlay.color === "cyan" ? "bg-cyan-500/40" : 
                  "bg-red-500/40"
                }`}
                style={{ opacity: overlay.opacity }}
              >
                <div 
                  className={`px-8 py-4 border-4 rounded-2xl rotate-[-15deg] ${
                    overlay.color === "violet" ? "border-violet-400" :
                    overlay.color === "cyan" ? "border-cyan-400" : 
                    "border-red-500"
                  }`}
                >
                  <span className={`text-4xl font-black ${
                    overlay.color === "violet" ? "text-violet-400" :
                    overlay.color === "cyan" ? "text-cyan-400" : 
                    "text-red-500"
                  }`}>
                    {overlay.label}
                  </span>
                </div>
              </div>
            )}
            
            {/* Content on image */}
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h2 className="text-3xl font-bold text-white mb-1">
                {option.title}
              </h2>
              <p className="text-white/70 text-sm">
                {option.description}
              </p>
            </div>
          </div>
        </div>

        {/* Action hints */}
        <div 
          className={`absolute top-1/2 -left-6 -translate-y-1/2 w-14 h-14 rounded-full bg-red-500/30 border-2 border-red-500 flex items-center justify-center transition-opacity ${
            position.x < -40 ? "opacity-100 scale-110" : "opacity-0"
          }`}
        >
          <XCircle className="w-8 h-8 text-red-500" />
        </div>
        <div 
          className={`absolute top-1/2 -right-6 -translate-y-1/2 w-14 h-14 rounded-full bg-cyan-500/30 border-2 border-cyan-400 flex items-center justify-center transition-opacity ${
            position.x > 40 ? "opacity-100 scale-110" : "opacity-0"
          }`}
        >
          <Check className="w-8 h-8 text-cyan-400" />
        </div>
      </div>

      {/* Instructions */}
      <div className="flex justify-center gap-6 mt-6 text-white/50">
        <div className="flex items-center gap-1">
          <XCircle className="w-5 h-5 text-red-400" />
          <span className="text-xs">Rechazar</span>
        </div>
        <div className="flex items-center gap-1">
          <Heart className="w-5 h-5 text-violet-400" />
          <span className="text-xs">Me gusta</span>
        </div>
        <div className="flex items-center gap-1">
          <Check className="w-5 h-5 text-cyan-400" />
          <span className="text-xs">Aprobar</span>
        </div>
      </div>
    </div>
  );
}

// Screen: Host (Create Room)
function HostScreen({
  roomTitle,
  options,
  onRoomTitleChange,
  onOptionsChange,
  onGenerateRoom,
}: {
  roomTitle: string;
  options: string[];
  onRoomTitleChange: (title: string) => void;
  onOptionsChange: (options: string[]) => void;
  onGenerateRoom: () => void;
}) {
  const [inputValue, setInputValue] = useState("");

  // Load from localStorage on mount
  useEffect(() => {
    const savedTitle = localStorage.getItem("swipeit_roomTitle");
    const savedOptions = localStorage.getItem("swipeit_options");
    
    if (savedTitle) onRoomTitleChange(savedTitle);
    if (savedOptions) onOptionsChange(JSON.parse(savedOptions));
  }, []);

  // Save to localStorage when data changes
  useEffect(() => {
    localStorage.setItem("swipeit_roomTitle", roomTitle);
    localStorage.setItem("swipeit_options", JSON.stringify(options));
  }, [roomTitle, options]);

  const addOption = () => {
    if (inputValue.trim()) {
      onOptionsChange([...options, inputValue.trim()]);
      setInputValue("");
    }
  };

  const removeOption = (index: number) => {
    onOptionsChange(options.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col min-h-screen">
      <HostHeader />

      <main className="flex-1 px-4 pb-32">
        <div className="max-w-md mx-auto">
          {/* Room Title Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-white/60 mb-2">
              Título de la sala
            </label>
            <input
              type="text"
              value={roomTitle}
              onChange={(e) => onRoomTitleChange(e.target.value)}
              placeholder="Ej: Cena de Equipo"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 transition-all"
            />
          </div>

          <h2 className="text-3xl font-bold text-white mb-2 mt-6">
            ¿Qué estamos decidiendo?
          </h2>
          <p className="text-white/60 mb-8">
            Añade las opciones para que tu grupo vote
          </p>

          {/* Add Options Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">Añadir opciones</h3>
              <span className="text-sm text-cyan-400 font-medium">
                {options.length} añadidas
              </span>
            </div>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addOption()}
                placeholder="Ej: Noche Italiana"
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 transition-all"
              />
              <button
                onClick={addOption}
                className="px-4 py-3 bg-violet-600 hover:bg-violet-500 rounded-2xl text-white font-medium transition-colors"
              >
                <span className="text-xl">+</span>
              </button>
            </div>

            {/* Options List */}
            <div className="space-y-2">
              {options.map((option, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between px-4 py-3 bg-white/5 border border-white/10 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-violet-600/30 text-violet-400 text-sm font-medium flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-white font-medium">{option}</span>
                  </div>
                  <button
                    onClick={() => removeOption(index)}
                    className="p-1 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X className="w-4 h-4 text-white/60" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Sticky Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f0a1a] via-[#0f0a1a]/95 to-transparent">
        <div className="max-w-md mx-auto">
          <button
            onClick={onGenerateRoom}
            className="w-full py-4 px-6 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-violet-600/25 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={options.length === 0}
          >
            <Rocket className="w-5 h-5" />
            Generar Sala y Link
          </button>
        </div>
      </div>
    </div>
  );
}

// Screen: Onboarding (Guest)
function OnboardingScreen({
  roomTitle,
  nickname,
  selectedAvatar,
  onNicknameChange,
  onAvatarChange,
  onJoin,
  onBack,
}: {
  roomTitle: string;
  nickname: string;
  selectedAvatar: Avatar | null;
  onNicknameChange: (nickname: string) => void;
  onAvatarChange: (avatar: Avatar) => void;
  onJoin: () => void;
  onBack: () => void;
}) {
  const avatars: Avatar[] = ["user", "user-circle", "ghost", "smile", "star", "zap"];

  // Load saved data on mount
  useEffect(() => {
    const savedNickname = localStorage.getItem("swipeit_nickname");
    const savedAvatar = localStorage.getItem("swipeit_avatar") as Avatar | null;
    
    if (savedNickname) onNicknameChange(savedNickname);
    if (savedAvatar) onAvatarChange(savedAvatar);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("swipeit_nickname", nickname);
    if (selectedAvatar) {
      localStorage.setItem("swipeit_avatar", selectedAvatar);
    }
  }, [nickname, selectedAvatar]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header with close button */}
      <header className="flex items-center justify-between px-4 py-3">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <X className="w-6 h-6 text-white/80" />
        </button>
        <span className="text-sm font-medium text-white/80">Bienvenido Invitado</span>
        <h1 className="text-xl font-bold text-cyan-400">SwipeIt</h1>
      </header>

      <main className="flex-1 px-4 pb-24">
        <div className="max-w-md mx-auto">
          {/* Welcome Title */}
          <div className="text-center mb-8 mt-4">
            <h2 className="text-2xl font-bold text-white mb-2">
              ¡Bienvenido a SwipeIt!
            </h2>
            <p className="text-white/70">
              Únete a la decisión: <span className="text-cyan-400 font-semibold">{roomTitle || "Cena de Equipo"}</span>
            </p>
          </div>

          {/* Nickname Input */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-white/80 mb-2">
              Elige tu apodo (Alias)
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => onNicknameChange(e.target.value)}
              placeholder="Ej: Chef Carlos"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 transition-all"
            />
          </div>

          {/* Avatar Selection */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-3">
              Selecciona tu Avatar
            </label>
            <div className="grid grid-cols-3 gap-3">
              {avatars.map((avatar) => (
                <button
                  key={avatar}
                  onClick={() => onAvatarChange(avatar)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all duration-200 ${
                    selectedAvatar === avatar
                      ? "bg-cyan-400/10 border-2 border-cyan-400 scale-105"
                      : "bg-white/5 border-2 border-transparent hover:bg-white/10"
                  }`}
                >
                  <div className="text-white">
                    {avatarIcons[avatar]}
                  </div>
                  <span className="text-xs text-white/60 capitalize">{avatar.replace("-", " ")}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Sticky Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f0a1a] via-[#0f0a1a]/95 to-transparent">
        <div className="max-w-md mx-auto">
          <button
            onClick={onJoin}
            disabled={!nickname.trim() || !selectedAvatar}
            className="w-full py-4 px-6 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-violet-600/25"
          >
            Unirse y empezar a votar
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Screen: Voting
function VotingScreen({
  options,
  currentIndex,
  onVote,
}: {
  options: Option[];
  currentIndex: number;
  onVote: () => void;
}) {
  const currentOption = options[currentIndex];

  if (!currentOption) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <VotingHeader current={currentIndex + 1} total={options.length} />

      {/* Counter Badge */}
      <div className="flex justify-center -mt-2 mb-6">
        <div className="px-6 py-2 bg-violet-600/30 border border-violet-500/50 rounded-full">
          <span className="text-xl font-bold text-white">
            {currentIndex + 1}
            <span className="text-white/50"> / {options.length}</span>
          </span>
        </div>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-32 -mt-4">
        {/* Swipe Card - key forces remount on index change for Tinder effect */}
        <div 
          key={currentIndex}
          className="animate-fade-in"
        >
          <SwipeCard
            option={currentOption}
            onSwipe={onVote}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-8 mt-8">
          <button
            onClick={onVote}
            className="w-16 h-16 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center hover:bg-red-500/30 hover:scale-110 transition-all duration-200 active:scale-95 shadow-lg"
          >
            <XCircle className="w-8 h-8 text-red-500" />
          </button>

          <button
            onClick={onVote}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center hover:scale-110 transition-all duration-200 shadow-xl shadow-violet-600/40 active:scale-95"
          >
            <Heart className="w-10 h-10 text-white" />
          </button>

          <button
            onClick={onVote}
            className="w-16 h-16 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center hover:bg-cyan-500/30 hover:scale-110 transition-all duration-200 active:scale-95 shadow-lg"
          >
            <Check className="w-8 h-8 text-cyan-400" />
          </button>
        </div>
      </main>
    </div>
  );
}

// Screen: Results (Ranking)
function ResultsScreen({
  options,
  onTiebreaker,
  onFinish,
}: {
  options: Option[];
  voters: Voter[];
  onTiebreaker: (tiedOptions: Option[]) => void;
  onFinish: () => void;
}) {
  // Sort by votes
  const sortedOptions = [...options].sort((a, b) => b.votes - a.votes);
  const maxVotes = sortedOptions[0]?.votes || 1;
  
  // Check for tie
  const topVotes = sortedOptions[0].votes;
  const tiedOptions = sortedOptions.filter(o => o.votes === topVotes);
  const hasTie = tiedOptions.length > 1;
  
  // Get podium colors
  const getPositionColor = (index: number) => {
    if (index === 0) return "from-yellow-400 to-orange-500";
    if (index === 1) return "from-gray-300 to-gray-400";
    if (index === 2) return "from-amber-600 to-amber-700";
    return "from-white/20 to-white/10";
  };
  
  const getPositionIcon = (index: number) => {
    if (index === 0) return <Crown className="w-5 h-5 text-white" />;
    if (index === 1) return <span className="text-lg font-bold text-gray-300">2</span>;
    if (index === 2) return <span className="text-lg font-bold text-amber-600">3</span>;
    return <span className="text-lg font-bold text-white/50">{index + 1}</span>;
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-center px-4 py-6">
        <h1 className="text-xl font-bold text-cyan-400">SwipeIt</h1>
      </header>

      <main className="flex-1 px-4 pb-32 overflow-y-auto">
        <div className="max-w-md mx-auto">
          {/* Title */}
          <div className="text-center mb-8">
            {hasTie ? (
              <>
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-orange-500/20 to-red-500/20 border-2 border-orange-500 flex items-center justify-center animate-pulse">
                  <Sparkles className="w-10 h-10 text-orange-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  ¡Hay un empate!
                </h2>
                <p className="text-white/60">
                  {tiedOptions.length} opciones quedaron igualadas
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-violet-600/20 to-purple-600/20 border-2 border-violet-500 flex items-center justify-center">
                  <Trophy className="w-10 h-10 text-violet-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  ¡Tenemos un ganador!
                </h2>
                <p className="text-white/60">
                  Ranking final de la votación
                </p>
              </>
            )}
          </div>

          {/* Ranking List */}
          <div className="space-y-3">
            {sortedOptions.map((option, index) => {
              const percentage = (option.votes / maxVotes) * 100;
              const isWinner = index === 0 && !hasTie;
              
              return (
                <div
                  key={option.id}
                  className={`relative p-4 rounded-2xl border transition-all ${
                    isWinner
                      ? "bg-gradient-to-r from-violet-600/30 to-purple-600/30 border-violet-500"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  {/* Position Badge */}
                  <div className={`absolute -left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-gradient-to-br ${getPositionColor(index)} flex items-center justify-center shadow-lg`}>
                    {getPositionIcon(index)}
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                      <img
                        src={option.imageUrl}
                        alt={option.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Info + Bar */}
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-bold truncate ${isWinner ? "text-white" : "text-white/90"}`}>
                        {option.title}
                      </h3>
                      
                      {/* Vote Bar */}
                      <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isWinner
                              ? "bg-gradient-to-r from-violet-500 to-purple-500"
                              : "bg-white/30"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-white/50">{option.votes} votos</span>
                        <span className="text-xs text-white/50">{Math.round(percentage)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Sticky Buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f0a1a] via-[#0f0a1a]/95 to-transparent">
        <div className="max-w-md mx-auto space-y-3">
          {hasTie && (
            <button
              onClick={() => onTiebreaker(tiedOptions)}
              className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg"
            >
              <Sparkles className="w-5 h-5" />
              Desempatar ({tiedOptions.length} opciones)
            </button>
          )}
          <button
            onClick={onFinish}
            className="w-full py-4 px-6 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            Nueva votación
          </button>
        </div>
      </div>
    </div>
  );
}

// Screen: Sudden Death (1v1)
function SuddenDeathScreen({
  options,
  onFinish,
}: {
  options: Option[];
  onFinish: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [winner, setWinner] = useState<Option | null>(null);
  
  const option1 = options[0];
  const option2 = options[1];

  const handleVote = (chosen: Option) => {
    setWinner(chosen);
  };

  const handleNewVote = () => {
    setCurrentIndex(0);
    setWinner(null);
  };

  if (winner) {
    // Winner screen
    return (
      <div className="flex flex-col min-h-screen">
        <header className="flex items-center justify-center px-4 py-6">
          <h1 className="text-xl font-bold text-cyan-400">SwipeIt</h1>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-4">
          <div className="max-w-md mx-auto text-center">
            {/* Trophy */}
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30 animate-bounce">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">
              ¡Ganador Final!
            </h2>
            <p className="text-white/60 mb-8">
              En el desempate quedó:
            </p>

            {/* Winner Card */}
            <div className="bg-gradient-to-br from-violet-600/20 to-cyan-600/20 border border-violet-500/30 rounded-3xl overflow-hidden">
              <div className="relative h-48">
                <img
                  src={winner.imageUrl}
                  alt={winner.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-violet-900/80 to-transparent" />
                <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-white">{winner.title}</h3>
              </div>
            </div>
          </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f0a1a] via-[#0f0a1a]/95 to-transparent">
          <div className="max-w-md mx-auto space-y-3">
            <button
              onClick={onFinish}
              className="w-full py-4 px-6 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Nueva votación
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-orange-400">⚡ DESEMPATE</h1>
          <div className="px-3 py-1 bg-orange-500/20 border border-orange-500/50 rounded-full">
            <span className="text-sm font-bold text-orange-400">1 vs 1</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-32">
        <h2 className="text-xl font-bold text-white mb-8 text-center">
          ¿Cuál prefieres?
        </h2>

        {/* 1v1 Cards */}
        <div className="w-full max-w-md space-y-4">
          {/* Option 1 */}
          <button
            onClick={() => handleVote(option1)}
            className="w-full bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-violet-500/50 hover:scale-[1.02] transition-all active:scale-[0.98]"
          >
            <div className="relative h-40">
              <img
                src={option1.imageUrl}
                alt={option1.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-xl font-bold text-white">{option1.title}</h3>
              </div>
            </div>
          </button>

          {/* VS Badge */}
          <div className="flex items-center justify-center">
            <div className="px-6 py-2 bg-orange-500/20 border border-orange-500 rounded-full">
              <span className="text-xl font-black text-orange-400">VS</span>
            </div>
          </div>

          {/* Option 2 */}
          <button
            onClick={() => handleVote(option2)}
            className="w-full bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-cyan-500/50 hover:scale-[1.02] transition-all active:scale-[0.98]"
          >
            <div className="relative h-40">
              <img
                src={option2.imageUrl}
                alt={option2.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-xl font-bold text-white">{option2.title}</h3>
              </div>
            </div>
          </button>
        </div>

        <button
          onClick={onFinish}
          className="mt-8 text-white/50 text-sm hover:text-white/70 transition-colors"
        >
          Cancelar y ver ranking
        </button>
      </main>
    </div>
  );
}

// Screen: Splash
function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-violet-950/40 via-[#0f0a1a] to-[#0f0a1a]">
        {/* Main violet orb - smooth breathing */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-600/30 rounded-full blur-[120px] animate-breathe" />
        {/* Secondary cyan orb - slower, offset */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-cyan-500/20 rounded-full blur-[100px] animate-breathe-slow" style={{ animationDelay: '1s' }} />
      </div>

      {/* Logo Container */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Logo with bounce animation */}
        <h1 className="animate-logo-bounce text-5xl md:text-6xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-cyan-400 via-violet-500 to-purple-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(34,211,238,0.5)]">
            SwipeIt
          </span>
        </h1>
        
        {/* Tagline */}
        <p className="mt-4 text-white/60 text-sm md:text-base font-medium animate-fade-in-up">
          Decisiones en segundos
        </p>
        
        {/* Decorative dots */}
        <div className="flex gap-2 mt-8 animate-fade-in-up">
          <div className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '0.1s' }} />
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
          <div className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '0.3s' }} />
        </div>
      </div>

      {/* Soft glow behind logo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-cyan-400/15 rounded-full blur-[100px] animate-breathe-slow" />
    </div>
  );
}

// Real food images from Unsplash (using photo IDs for consistency)
const realFoodImages: Record<string, string> = {
  pizza: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=600&fit=crop&q=80",
  sushi: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&h=600&fit=crop&q=80",
  coffee: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=600&fit=crop&q=80",
  breakfast: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=800&h=600&fit=crop&q=80",
  wine: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&h=600&fit=crop&q=80",
  restaurant: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop&q=80",
  taco: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&h=600&fit=crop&q=80",
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=600&fit=crop&q=80",
  pasta: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=600&fit=crop&q=80",
  curry: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800&h=600&fit=crop&q=80",
  icecream: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=800&h=600&fit=crop&q=80",
  dessert: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=600&fit=crop&q=80",
  cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&h=600&fit=crop&q=80",
  movie: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=600&fit=crop&q=80",
  beach: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop&q=80",
  mountain: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&h=600&fit=crop&q=80",
  default: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop&q=80",
};

// Helper to get real image URL based on option title
function getImageUrlForOption(title: string): string {
  const lowerTitle = title.toLowerCase();
  
  // Match keywords to real food images [keyword, imageKey]
  const keywordMappings: [string, string][] = [
    ["pizza", "pizza"],
    ["sushi", "sushi"],
    ["japonés", "sushi"],
    ["japones", "sushi"],
    ["cafe", "coffee"],
    ["café", "coffee"],
    ["coffee", "coffee"],
    ["brunch", "breakfast"],
    ["desayuno", "breakfast"],
    ["breakfast", "breakfast"],
    ["vino", "wine"],
    ["wine", "wine"],
    ["cerveza", "wine"],
    ["beer", "wine"],
    ["restaurante", "restaurant"],
    ["restaurant", "restaurant"],
    ["bar", "restaurant"],
    ["taco", "taco"],
    ["tacos", "taco"],
    ["mexicano", "taco"],
    ["burger", "burger"],
    ["hamburguesa", "burger"],
    ["pasta", "pasta"],
    ["italiano", "pasta"],
    ["espagueti", "pasta"],
    ["curry", "curry"],
    ["indio", "curry"],
    ["hindú", "curry"],
    ["helado", "icecream"],
    ["ice cream", "icecream"],
    ["gelado", "icecream"],
    ["postre", "dessert"],
    ["dessert", "dessert"],
    ["dulce", "dessert"],
    ["cake", "cake"],
    ["pastel", "cake"],
    ["cumpleaños", "cake"],
    ["cine", "movie"],
    ["película", "movie"],
    ["movie", "movie"],
    ["serie", "movie"],
    ["playa", "beach"],
    ["vacaciones", "beach"],
    ["montaña", "mountain"],
    ["mountain", "mountain"],
    ["hiking", "mountain"],
  ];

  for (const [keyword, imageKey] of keywordMappings) {
    if (lowerTitle.includes(keyword)) {
      return realFoodImages[imageKey] || realFoodImages.default;
    }
  }

  return realFoodImages.default;
}

// Helper to convert string options to Option objects
function createVotingOptions(stringOptions: string[]): Option[] {
  // Map option names to icons
  const iconMap: Record<string, React.ReactNode> = {
    pizza: optionIcons.pizza,
    sushi: optionIcons.sushi,
    coffee: optionIcons.coffee,
    wine: optionIcons.wine,
    cake: optionIcons.cake,
    icecream: optionIcons.icecream,
  };

  // Get icon based on title
  const getIconForOption = (title: string): React.ReactNode => {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes("pizza")) return iconMap.pizza;
    if (lowerTitle.includes("sushi") || lowerTitle.includes("japon") || lowerTitle.includes("japones")) return iconMap.sushi;
    if (lowerTitle.includes("cafe") || lowerTitle.includes("coffee") || lowerTitle.includes("brunch") || lowerTitle.includes("desayuno")) return iconMap.coffee;
    if (lowerTitle.includes("vino") || lowerTitle.includes("wine")) return iconMap.wine;
    if (lowerTitle.includes("pastel") || lowerTitle.includes("cake") || lowerTitle.includes("postre")) return iconMap.cake;
    if (lowerTitle.includes("helado") || lowerTitle.includes("ice cream") || lowerTitle.includes("heladería")) return iconMap.icecream;
    
    // Default: return a random icon
    const icons = Object.values(iconMap);
    return icons[Math.floor(Math.random() * icons.length)];
  };

  return stringOptions.map((title, index) => {
    return {
      id: index + 1,
      title,
      description: `Opción ${index + 1} para votar`,
      icon: getIconForOption(title),
      imageUrl: getImageUrlForOption(title),
      votes: 0,
    };
  });
}

// Main Component
export default function SwipeItApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("splash");
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  
  // Persistent state
  const [roomTitle, setRoomTitle] = useState("");
  const [options, setOptions] = useState<string[]>([]);
  const [nickname, setNickname] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(null);
  
  // Voting state with simulated votes
  const [votingOptions, setVotingOptions] = useState<Option[]>([]);
  const [tiedOptions, setTiedOptions] = useState<Option[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const savedTitle = localStorage.getItem("swipeit_roomTitle");
    const savedOptions = localStorage.getItem("swipeit_options");
    const savedNickname = localStorage.getItem("swipeit_nickname");
    const savedAvatar = localStorage.getItem("swipeit_avatar") as Avatar | null;
    
    if (savedTitle) setRoomTitle(savedTitle);
    if (savedOptions) setOptions(JSON.parse(savedOptions));
    if (savedNickname) setNickname(savedNickname);
    if (savedAvatar) setSelectedAvatar(savedAvatar);
  }, []);

  // Auto transition from splash
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentScreen("host");
    }, 3500);
    
    return () => clearTimeout(timer);
  }, []);

  // Create voters list
  const voters = selectedAvatar && nickname
    ? generateMockVoters(nickname, selectedAvatar)
    : [
        { name: "Carlos", avatar: "user" as Avatar },
        { name: "María", avatar: "user-circle" as Avatar },
        { name: "Pedro", avatar: "ghost" as Avatar },
        { name: "Ana", avatar: "smile" as Avatar },
      ];

  const handleGenerateRoom = () => {
    // Save to localStorage before navigating
    localStorage.setItem("swipeit_roomTitle", roomTitle);
    localStorage.setItem("swipeit_options", JSON.stringify(options));
    setCurrentScreen("onboarding");
  };

  const handleJoin = () => {
    // Initialize voting options with votes
    const initialOptions = options.length > 0 
      ? createVotingOptions(options) 
      : defaultOptions;
    
    setVotingOptions(initialOptions);
    setCurrentScreen("voting");
    setCurrentOptionIndex(0);
  };

  const handleVote = () => {
    // Simulate adding votes to current option (your vote + random mock votes)
    const currentOption = votingOptions[currentOptionIndex];
    const yourVote = 1;
    const mockVotes = Math.floor(Math.random() * 3) + 1; // 1-3 random votes
    const totalVotes = yourVote + mockVotes;
    
    // Update votes for current option
    const updatedOptions = [...votingOptions];
    updatedOptions[currentOptionIndex] = {
      ...currentOption,
      votes: currentOption.votes + totalVotes,
    };
    setVotingOptions(updatedOptions);
    
    // Move to next or show results
    if (currentOptionIndex < updatedOptions.length - 1) {
      setCurrentOptionIndex(currentOptionIndex + 1);
    } else {
      // All options voted, show results
      setCurrentScreen("results");
    }
  };

  const handleTiebreaker = (tied: Option[]) => {
    setTiedOptions(tied);
    setCurrentScreen("suddenDeath");
  };

  const handleSuddenDeathWinner = () => {
    setCurrentScreen("results");
  };

  const handleFinish = () => {
    // Clear session data for fresh start
    localStorage.removeItem("swipeit_roomTitle");
    localStorage.removeItem("swipeit_options");
    
    // Reset state
    setCurrentScreen("host");
    setCurrentOptionIndex(0);
    setRoomTitle("");
    setOptions([]);
    setVotingOptions([]);
    setTiedOptions([]);
  };

  const handleBack = () => {
    setCurrentScreen("host");
  };

  return (
    <div className="min-h-screen bg-[#0f0a1a]">
      {/* Background Gradient */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 0%, rgba(120, 80, 200, 0.15) 0%, rgba(15, 10, 26, 1) 70%)"
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        {currentScreen === "splash" && <SplashScreen />}
        {currentScreen === "host" && (
          <HostScreen
            roomTitle={roomTitle}
            options={options}
            onRoomTitleChange={setRoomTitle}
            onOptionsChange={setOptions}
            onGenerateRoom={handleGenerateRoom}
          />
        )}
        {currentScreen === "onboarding" && (
          <OnboardingScreen
            roomTitle={roomTitle}
            nickname={nickname}
            selectedAvatar={selectedAvatar}
            onNicknameChange={setNickname}
            onAvatarChange={setSelectedAvatar}
            onJoin={handleJoin}
            onBack={handleBack}
          />
        )}
        {currentScreen === "voting" && (
          <VotingScreen
            options={votingOptions}
            currentIndex={currentOptionIndex}
            onVote={handleVote}
          />
        )}
        {currentScreen === "results" && (
          <ResultsScreen
            options={votingOptions}
            voters={voters}
            onTiebreaker={handleTiebreaker}
            onFinish={handleFinish}
          />
        )}
        {currentScreen === "suddenDeath" && (
          <SuddenDeathScreen
            options={tiedOptions}
            onFinish={handleFinish}
          />
        )}
      </div>
    </div>
  );
}
