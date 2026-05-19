// ============================================================
// Instant Kirana — App Configuration
// Replace TODO values with real keys before going live
// ============================================================

export const Config = {
  API_BASE_URL: 'http://localhost:3000/api/v1', // TODO: Replace with production URL
  SOCKET_URL: 'http://localhost:3000',           // TODO: Replace with production URL
  GOOGLE_MAPS_KEY: 'YOUR_GOOGLE_MAPS_API_KEY',  // TODO: Add real key
  RAZORPAY_KEY_ID: 'rzp_test_XXXXXXXXXXXXXXXX', // TODO: Add real Razorpay test key
  SENTRY_DSN: 'YOUR_SENTRY_DSN',                // TODO: Add Sentry DSN
  MIXPANEL_TOKEN: 'YOUR_MIXPANEL_TOKEN',        // TODO: Add Mixpanel token

  // App Settings
  OTP_LENGTH: 6,
  OTP_RESEND_TIMER: 30, // seconds
  DELIVERY_RADIUS_KM: 3,
  MAX_CART_QUANTITY: 20,
  DELIVERY_FEE: 30,     // ₹ default delivery fee
  FREE_DELIVERY_ABOVE: 299, // ₹

  // Pagination
  STORES_PER_PAGE: 10,
  PRODUCTS_PER_PAGE: 20,
  ORDERS_PER_PAGE: 15,
};
