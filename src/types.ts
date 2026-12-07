export type TabType = 'home' | 'explore' | 'camera' | 'history' | 'settings';

export type MaterialCategoryType = 'plastic' | 'metal' | 'paper' | 'fabric' | 'glass' | 'wood' | 'composite' | 'general';

export interface RecycleCodeItem {
  id: string;
  code: string;
  number: string;
  name: string;
  fullName: string;
  category: MaterialCategoryType;
  categoryName: string;
  description: string;
  recyclability: 'Dễ tái chế' | 'Khó tái chế' | 'Tùy địa phương';
  commonItems: string[];
  imageUrl?: string;
  sources?: ReadonlyArray<{ title: string; url: string }>;
}

export interface QuizQuestion {
  id?: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface MaterialCategory {
  id: string;
  title: string;
  materialType: MaterialCategoryType;
  color: string;
  bgGradient: string;
  bannerImage: string;
  description: string;
  tips: string;
  // Nội dung chuyên sâu (Deep dive)
  lifecycle?: {
    step: number;
    title: string;
    description: string;
  }[];
  ecoStats?: {
    energySaved: string;
    decomposeYears: string;
    co2Reduction: string;
  };
  dos?: string[];
  donts?: string[];
  creativeUses?: string[];
  quizzes?: QuizQuestion[];
  quiz?: QuizQuestion;
  badgeReward?: {
    id: string;
    title: string;
    icon: string;
    description: string;
  };
}

export interface HistoryItem {
  id: string;
  title: string;
  code: string;
  categoryName: string;
  materialType: MaterialCategoryType;
  timestamp?: string;
  scannedAt?: string;
  scanSource?: 'camera' | 'gallery';
  status: 'Đạt chuẩn' | 'Cần làm sạch' | 'Không thể tái chế' | 'Chưa đánh giá';
  thumbnailUrl: string;
  confidence?: number;
  codeId?: string;
}

export interface SettingsState {
  vibration: boolean;
  sound: boolean;
  autoSaveHistory: boolean;
  cameraGrid: boolean;
  colabApiUrl: string;
  useColabApi: boolean;
  cameraPermission?: 'granted' | 'denied' | 'prompt';
}

