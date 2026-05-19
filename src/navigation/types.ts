// ============================================================
// Navigation Types — all screen params typed
// ============================================================

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Otp: { phone: string };
  SetName: { phone: string };
};

export type AppStackParamList = {
  BottomTabs: undefined;
  StoreDetail: { storeId: string; storeName: string };
  ProductDetail: { productId: string; storeId: string };
  Cart: undefined;
  Checkout: undefined;
  OrderPlaced: { orderId: string; estimatedTime: number };
  Tracking: { orderId: string };
  OrderDetail: { orderId: string };
  Support: { orderId?: string };
  AddAddress: undefined;
  AllStores: undefined;
  SearchMain: undefined;
};

export type BottomTabParamList = {
  Home: undefined;
  Search: undefined;
  Orders: undefined;
  Profile: undefined;
};
