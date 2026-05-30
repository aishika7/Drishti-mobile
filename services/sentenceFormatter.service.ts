import { SpeechPriority } from './speechQueue.service';

export class SentenceFormatterService {
  /**
   * Format raw detections and guidance text into natural speech.
   */
  static formatNaturalSentence(guidanceText: string | undefined, detections: any[], priority: SpeechPriority): string | null {
    // If the server provided a good guidance text, we can refine it
    if (guidanceText) {
      let text = guidanceText.trim();
      
      // Ensure sentence ends with punctuation for natural TTS pausing
      if (!text.endsWith('.') && !text.endsWith('!') && !text.endsWith('?')) {
        text += '.';
      }

      // Prepend context for critical alerts
      if (priority === 'CRITICAL' && !text.toLowerCase().includes('caution') && !text.toLowerCase().includes('warning')) {
        return `Caution! ${text}`;
      }

      return text;
    }

    // Fallback if no guidanceText but we have detections
    if (detections && detections.length > 0) {
      const labels = Array.from(new Set(detections.map(d => d.label.toLowerCase())));
      
      if (priority === 'CRITICAL') {
        return `Immediate obstacle: ${labels.join(' and ')} ahead.`;
      } else if (priority === 'HIGH') {
        return `${labels.join(', ')} detected nearby.`;
      } else {
        return `Found ${labels.join(', ')}.`;
      }
    }

    return null;
  }
}
