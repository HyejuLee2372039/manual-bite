export interface Cafe {
  id: string;
  name: string;
  address: string;
  location: {
    lat: number;
    lng: number;
  };
  avgNoise: number;
  avgOutlets: number;
  avgSeats: number;
  avgWifi: number;
  avgStayTime: number;
  avgDessert: number;
  avgDrink: number;
  notes?: string;
  aiSummary?: string;
  studyScore: number;
  reviewCount: number;
  createdBy?: string;
}

export interface Review {
  id: string;
  userId: string;
  cafeId: string;
  noise: number; // 1: Quiet, 2: Moderate, 3: Noisy
  outlets: number; // 1: Few, 2: Some, 3: Many
  seats: number; // 1: Bad, 2: Good, 3: Excellent
  wifi: number; // 1: Slow, 2: Moderate, 3: Fast
  stayTime: number; // 1: Short, 2: Moderate, 3: Long
  dessert: number; // 1: Bad, 2: Good, 3: Excellent
  drink: number; // 1: Bad, 2: Good, 3: Excellent
  timestamp: any;
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  studyStyle: string;
  contributionCount: number;
  favorites?: string[];
  isAnonymous?: boolean;
}
