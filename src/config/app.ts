// API configuration
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.0.101:3000';

// Google Sign-In configuration
// You need to add the Web Client ID from Google Cloud Console
// Go to: https://console.cloud.google.com/apis/credentials
// Find your OAuth 2.0 Client ID (Web type) created by Firebase
export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '';
