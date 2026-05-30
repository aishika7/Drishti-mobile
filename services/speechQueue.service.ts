import * as Speech from 'expo-speech';

export type SpeechPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface SpeechRequest {
  id: string;
  text: string;
  priority: SpeechPriority;
  timestamp: number;
}

export interface VoiceSettings {
  language?: string;
  speed?: number;
  pitch?: number;
  volume?: number;
}

const PRIORITY_SCORE: Record<SpeechPriority, number> = {
  CRITICAL: 100,
  HIGH: 75,
  MEDIUM: 50,
  LOW: 25,
};

class SpeechQueueManager {
  private queue: SpeechRequest[] = [];
  private isSpeaking: boolean = false;
  private currentSpeech: SpeechRequest | null = null;
  private recentHistory: Map<string, number> = new Map(); // For debouncing
  private DEBOUNCE_MS = 5000; // 5 seconds cooldown for identical non-critical messages

  public speak(
    text: string,
    priority: SpeechPriority,
    settings: VoiceSettings = {}
  ) {
    if (!text || text.trim() === '') return;

    const normalizedText = text.trim().toLowerCase();
    const now = Date.now();

    // Debounce / Cooldown layer
    if (priority !== 'CRITICAL') {
      const lastSpoken = this.recentHistory.get(normalizedText);
      if (lastSpoken && now - lastSpoken < this.DEBOUNCE_MS) {
        // Skip repetitive speech
        return;
      }
    }

    const request: SpeechRequest = {
      id: Math.random().toString(36).substring(7),
      text: text.trim(),
      priority,
      timestamp: now,
    };

    // If currently speaking a lower priority message, we can interrupt it
    // if the new message is CRITICAL or significantly higher priority.
    if (this.isSpeaking && this.currentSpeech) {
      if (PRIORITY_SCORE[priority] > PRIORITY_SCORE[this.currentSpeech.priority] && priority === 'CRITICAL') {
        Speech.stop();
        this.isSpeaking = false;
        this.currentSpeech = null;
        // Prepend to queue
        this.queue.unshift(request);
        this.processQueue(settings);
        return;
      }
    }

    // Add to queue and sort by priority
    this.queue.push(request);
    this.queue.sort((a, b) => PRIORITY_SCORE[b.priority] - PRIORITY_SCORE[a.priority]);

    if (!this.isSpeaking) {
      this.processQueue(settings);
    }
  }

  private processQueue(settings: VoiceSettings) {
    if (this.queue.length === 0) {
      this.isSpeaking = false;
      this.currentSpeech = null;
      return;
    }

    this.isSpeaking = true;
    this.currentSpeech = this.queue.shift() || null;

    if (!this.currentSpeech) {
      this.isSpeaking = false;
      return;
    }

    // Update history for debouncing
    this.recentHistory.set(this.currentSpeech.text.toLowerCase(), Date.now());

    // Clean up old history to prevent memory leaks
    const now = Date.now();
    for (const [key, timestamp] of this.recentHistory.entries()) {
      if (now - timestamp > this.DEBOUNCE_MS * 2) {
        this.recentHistory.delete(key);
      }
    }

    Speech.speak(this.currentSpeech.text, {
      language: settings.language,
      rate: settings.speed,
      pitch: settings.pitch,
      volume: settings.volume,
      onDone: () => this.handleSpeechComplete(settings),
      onStopped: () => this.handleSpeechComplete(settings),
      onError: () => this.handleSpeechComplete(settings),
    });
  }

  private handleSpeechComplete(settings: VoiceSettings) {
    this.isSpeaking = false;
    this.currentSpeech = null;
    this.processQueue(settings);
  }

  public stop() {
    Speech.stop();
    this.queue = [];
    this.isSpeaking = false;
    this.currentSpeech = null;
    this.recentHistory.clear();
  }
}

export const speechQueue = new SpeechQueueManager();
