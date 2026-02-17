import { generateMessageId } from '../uuidHelper';

describe('generateMessageId', () => {
    it('should generate a valid UUID v4', () => {
        const messageId = generateMessageId();
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        expect(messageId).toMatch(uuidRegex);
    });

    it('should generate unique IDs', () => {
        const id1 = generateMessageId();
        const id2 = generateMessageId();
        expect(id1).not.toBe(id2);
    });

    it('should generate IDs of correct length', () => {
        const messageId = generateMessageId();
        expect(messageId).toHaveLength(36);
    });

    it('should generate different IDs on multiple calls', () => {
        const ids = new Set();
        for (let i = 0; i < 100; i++) {
            ids.add(generateMessageId());
        }
        expect(ids.size).toBe(100);
    });
});
