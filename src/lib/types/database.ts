export type UserRole = 'pending' | 'member' | 'admin';

export type RestaurantCategory =
  | '한식'
  | '중식'
  | '일식'
  | '양식'
  | '카페'
  | '분식'
  | '치킨'
  | '피자'
  | '패스트푸드'
  | '기타';

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: UserRole;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  road_address: string | null;
  latitude: number;
  longitude: number;
  category: RestaurantCategory;
  one_line_description: string | null;
  recommended_menu: string | null;
  price_range: string | null;
  visit_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface RestaurantWithProfile extends Restaurant {
  profiles: Pick<Profile, 'id' | 'display_name' | 'avatar_url'>;
}

export interface RestaurantPhoto {
  id: string;
  restaurant_id: string;
  uploaded_by: string;
  image_url: string;
  caption: string | null;
  created_at: string;
}

export interface RestaurantPhotoWithProfile extends RestaurantPhoto {
  profiles: Pick<Profile, 'id' | 'display_name' | 'avatar_url'>;
}

export interface RestaurantReview {
  id: string;
  restaurant_id: string;
  author_id: string;
  rating: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface RestaurantReviewWithProfile extends RestaurantReview {
  profiles: Pick<Profile, 'id' | 'display_name' | 'avatar_url'>;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'>;
        Update: Partial<Pick<Profile, 'display_name' | 'avatar_url' | 'role' | 'bio' | 'updated_at'>>;
      };
      restaurants: {
        Row: Restaurant;
        Insert: Omit<Restaurant, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Restaurant, 'id' | 'created_at'>>;
      };
      restaurant_photos: {
        Row: RestaurantPhoto;
        Insert: Omit<RestaurantPhoto, 'id' | 'created_at'>;
        Update: Partial<Omit<RestaurantPhoto, 'id' | 'created_at'>>;
      };
      restaurant_reviews: {
        Row: RestaurantReview;
        Insert: Omit<RestaurantReview, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<RestaurantReview, 'id' | 'created_at'>>;
      };
    };
  };
}
