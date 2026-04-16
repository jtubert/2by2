export interface PhotoWithUsers {
  id: string;
  state: string;
  imageHalfUrl: string;
  imageFullUrl: string;
  filter: string;
  featured: boolean;
  locationHalfStr: string;
  locationFullStr: string;
  locationHalfLat: number | null;
  locationHalfLng: number | null;
  locationFullLat: number | null;
  locationFullLng: number | null;
  createdAt: Date;
  user: UserSummary;
  userFull: UserSummary | null;
  _count: { likes: number; comments: number };
  likedByMe?: boolean;
}

export interface UserSummary {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
}

export interface CommentWithUser {
  id: string;
  text: string;
  createdAt: Date;
  user: UserSummary;
}

export interface NotificationData {
  id: string;
  type: string;
  content: string;
  photoId: string | null;
  createdAt: Date;
  byUser: UserSummary;
}

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  bio: string;
  avatarUrl: string;
  _count: {
    photosStarted: number;
    photosCompleted: number;
    followers: number;
    following: number;
  };
  isFollowing?: boolean;
  isOwnProfile?: boolean;
}
