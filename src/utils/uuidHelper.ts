import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique message ID for API request tracking
 * @returns A UUID v4 string for use as X-Message-Id header
 */
export const generateMessageId = (): string => {
    try {
        return uuidv4();
    } catch (error) {
        // Fallback to timestamp-based ID if uuid generation fails
        console.warn('UUID generation failed, using fallback:', error);
        return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
};
