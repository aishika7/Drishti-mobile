import apiClient from './api.client'
import type {
  GuestSessionRequest,
  GuestSessionResponse,
  DetectionResult,
  OCRResult,
  OCRMode,
  AIResponse,
  SOSRequest,
  SOSResponse,
  EmergencyContact,
  UserSettings,
  VoicePreference,
  SystemHealth,
  AIServiceStatus,
} from '@drishti/types'

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  createGuestSession: (data: GuestSessionRequest) =>
    apiClient.post<GuestSessionResponse>('/auth/guest', data).then((r) => r.data),

  validateSession: (sessionId: string) =>
    apiClient.get<{ valid: boolean; sessionId: string; userId: string }>(
      `/auth/session/${sessionId}`
    ).then((r) => r.data),
}

// ── Vision ────────────────────────────────────────────────────────────────────

export const visionApi = {
  detect: (sessionId: string, imageBase64: string) =>
    apiClient
      .post<DetectionResult>('/vision/detect', {
        sessionId,
        imageBase64,
        timestamp: Date.now(),
      })
      .then((r) => r.data),

  describe: (sessionId: string, imageBase64: string) =>
    apiClient
      .post<{ description: string; processingMs: number }>('/vision/describe', {
        sessionId,
        imageBase64,
      })
      .then((r) => r.data),
}

// ── OCR ───────────────────────────────────────────────────────────────────────

export const ocrApi = {
  read: (sessionId: string, imageBase64: string, mode: OCRMode = 'SCENE_TEXT') =>
    apiClient
      .post<OCRResult>('/ocr/read', { sessionId, imageBase64, mode })
      .then((r) => r.data),
}

// ── AI ────────────────────────────────────────────────────────────────────────

export const aiApi = {
  chat: (
    sessionId: string,
    message: string,
    context?: { lastDetection?: DetectionResult }
  ) =>
    apiClient
      .post<AIResponse>('/ai/chat', { sessionId, message, context })
      .then((r) => r.data),

  getHistory: (sessionId: string) =>
    apiClient
      .get<{ records: Array<{ userInput: string; aiResponse: string; timestamp: string }>; count: number }>(
        `/ai/history/${sessionId}`
      )
      .then((r) => r.data),
}

// ── Emergency ─────────────────────────────────────────────────────────────────

export const emergencyApi = {
  sos: (data: SOSRequest) =>
    apiClient.post<SOSResponse>('/emergency/sos', data).then((r) => r.data),

  getContacts: (userId: string) =>
    apiClient
      .get<{ contacts: EmergencyContact[]; count: number }>(`/emergency/contacts/${userId}`)
      .then((r) => r.data),

  addContact: (data: { userId: string; name: string; phone: string; isPrimary?: boolean }) =>
    apiClient.put<{ contact: EmergencyContact }>('/emergency/contacts', data).then((r) => r.data),

  deleteContact: (contactId: string) =>
    apiClient.delete(`/emergency/contacts/${contactId}`).then((r) => r.data),
}

// ── Settings ──────────────────────────────────────────────────────────────────

export const settingsApi = {
  get: (userId: string) =>
    apiClient
      .get<{ settings: UserSettings; voicePreference: VoicePreference; displayName?: string }>(
        `/settings/${userId}`
      )
      .then((r) => r.data),

  update: (
    userId: string,
    data: {
      settings?: Partial<UserSettings>
      voicePreference?: Partial<VoicePreference>
      displayName?: string
    }
  ) => apiClient.put(`/settings/${userId}`, data).then((r) => r.data),
}

// ── System ────────────────────────────────────────────────────────────────────

export const systemApi = {
  health: () => apiClient.get<SystemHealth>('/system/health').then((r) => r.data),
  aiStatus: () => apiClient.get<AIServiceStatus>('/system/ai-status').then((r) => r.data),
}
