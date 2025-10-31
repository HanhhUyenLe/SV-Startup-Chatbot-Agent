/**
 * Environment configuration cho development
 * Sử dụng khi chạy ng serve
 */

export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  chatbotUrl: 'http://localhost:8501/api',
  jwtTokenKey: 'ntt_auth_token',
  tokenExpiryKey: 'ntt_token_expiry'
};
