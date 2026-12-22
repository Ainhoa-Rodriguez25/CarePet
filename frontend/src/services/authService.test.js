import { describe, expect, it } from 'vitest';
import authService from './authService';

const USER_KEY = 'carepet_user';

describe('authService.getCurrentUser', () => {
    it('returns null when no user is stored', () => {
        expect(authService.getCurrentUser()).toBeNull();
    });

    it('returns null when the stored user is not valid JSON', () => {
        localStorage.setItem(USER_KEY, '{not-json');

        expect(authService.getCurrentUser()).toBeNull();
    });

    it('returns the stored user when it is valid JSON', () => {
        const user = { id: 1, name: 'Ana', email: 'ana@email.com' };
        localStorage.setItem(USER_KEY, JSON.stringify(user));

        expect(authService.getCurrentUser()).toEqual(user);
    });
});
