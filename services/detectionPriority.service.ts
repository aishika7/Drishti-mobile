import { SpeechPriority } from './speechQueue.service';
import type { DetectionResult } from '@drishti/types'; // Assuming this exists or falls back to any

export class DetectionPriorityService {
  /**
   * Determine the priority of a detection result
   */
  static getPriorityLevel(result: any): SpeechPriority {
    if (!result) return 'LOW';

    // Base priority off the hazard level from the server
    if (result.hazardLevel === 'CRITICAL') {
      return 'CRITICAL';
    }
    
    if (result.hazardLevel === 'HIGH') {
      return 'HIGH';
    }

    // Check specific labels if hazardLevel isn't explicit enough
    const hasPerson = result.detections?.some((d: any) => 
      d.label.toLowerCase().includes('person') || 
      d.label.toLowerCase().includes('pedestrian')
    );
    if (hasPerson) return 'HIGH';

    const hasObstacle = result.detections?.some((d: any) => 
      ['door', 'wall', 'pole', 'tree', 'car', 'vehicle'].includes(d.label.toLowerCase())
    );
    if (hasObstacle) return 'MEDIUM';

    return 'LOW';
  }
}
