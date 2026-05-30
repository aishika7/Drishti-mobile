// ─────────────────────────────────────────────────────────────────────────────
// Drishti AI — Shared TypeScript Types
// Used by both apps/mobile and apps/server
// ─────────────────────────────────────────────────────────────────────────────

// ── Enums ────────────────────────────────────────────────────────────────────

export type HazardLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type OCRMode = 'SCENE_TEXT' | 'DOCUMENT' | 'SIGN'
export type Platform = 'ANDROID' | 'IOS' | 'WEB'
export type SessionStatus = 'ACTIVE' | 'EXPIRED'
export type EmergencyType = 'SOS' | 'FALL_DETECTED' | 'MANUAL'

// ── Detection ─────────────────────────────────────────────────────────────────

export interface DetectedObject {
  label: string
  confidence: number // 0.0–1.0
  bbox: [x: number, y: number, width: number, height: number]
  hazard: boolean
}

export interface DetectionResult {
  detections: DetectedObject[]
  hazardLevel: HazardLevel
  guidanceText: string
  nearestDistance?: number // meters
  processingMs: number
  timestamp: number
  serviceError?: boolean
}

// ── OCR ───────────────────────────────────────────────────────────────────────

export interface OCRResult {
  text: string
  confidence: number // 0.0–1.0
  language: string
  wordCount: number
  processingMs: number
  serviceError?: boolean
}

// ── AI Chat ───────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
  timestamp: number
}

export interface AIResponse {
  reply: string
  voiceText: string
  tokensUsed?: number
  latencyMs: number
  serviceError?: boolean
}

// ── Auth / Session ────────────────────────────────────────────────────────────

export interface GuestSessionRequest {
  deviceId: string
  platform: Platform
  appVersion: string
  osVersion?: string
  deviceModel?: string
}

export interface GuestSessionResponse {
  sessionId: string
  userId: string
  displayName?: string | null
  expiresAt: string
  isNewUser: boolean
}

// ── Emergency ─────────────────────────────────────────────────────────────────

export interface EmergencyContact {
  id: string
  name: string
  phone: string
  isPrimary: boolean
}

export interface SOSRequest {
  sessionId: string
  location?: {
    lat?: number
    lng?: number
    address?: string
  }
}

export interface SOSResponse {
  eventId: string
  timestamp: string
  contacts: EmergencyContact[]
  location?: SOSRequest['location']
  message: string
}

// ── Settings ──────────────────────────────────────────────────────────────────

export interface UserSettings {
  detectionSensitivity: number // 0–100
  verbosityLevel: 1 | 2 | 3   // 1=minimal, 2=normal, 3=detailed
  darkMode: boolean
  hapticFeedback: boolean
  frameIntervalMs: number // ms between auto-detection frames (default: 2000)
  language: string         // BCP-47 (e.g. "en-US", "hi-IN")
  highContrastMode: boolean
}

export interface VoicePreference {
  speed: number  // 0.5–2.0
  pitch: number  // 0.5–2.0
  volume: number // 0.0–1.0
  language: string
}

// ── API Utilities ─────────────────────────────────────────────────────────────

export interface ApiError {
  error: true
  code: string
  message: string
  statusCode: number
}

export interface ApiSuccess<T> {
  data?: T
  message?: string
}

/** Type guard to check if a response is an API error */
export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'error' in value && (value as ApiError).error === true
}

// ── System ────────────────────────────────────────────────────────────────────

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down'
  timestamp: string
  version: string
  services: {
    database: { status: string; latencyMs: number }
    server: { status: string }
  }
}

export interface AIServiceStatus {
  aiService: { status: string; url: string }
  models: {
    yolo: { status: string; model: string }
    ocr: { status: string; engine: string }
    gemini: { status: string; model: string; keyConfigured: boolean; keySetupUrl: string }
  }
}
