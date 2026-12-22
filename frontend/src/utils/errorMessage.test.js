import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './errorMessage';

const FALLBACK = 'No se ha podido registrar la toma. Inténtalo de nuevo.';
const BACKEND_MESSAGE = 'Hoy ya se han registrado todas las tomas permitidas de este medicamento (máximo: 2 al día).';

function httpError(status, data) {
    return { response: { status, data } };
}

describe('getErrorMessage', () => {
    it('returns the plain-text backend message on a 4xx error (CA1)', () => {
        expect(getErrorMessage(httpError(400, BACKEND_MESSAGE), FALLBACK)).toBe(BACKEND_MESSAGE);
    });

    it('returns the message field of a JSON body on a 4xx error (CA2)', () => {
        expect(getErrorMessage(httpError(400, { message: BACKEND_MESSAGE }), FALLBACK)).toBe(BACKEND_MESSAGE);
    });

    it('returns the fallback on a 5xx error even if it carries a message (CA3)', () => {
        expect(getErrorMessage(httpError(500, 'NullPointerException at line 42'), FALLBACK)).toBe(FALLBACK);
    });

    it('returns the fallback on a network failure without response (CA3)', () => {
        expect(getErrorMessage(new Error('Network Error'), FALLBACK)).toBe(FALLBACK);
    });

    it('returns the fallback on a 4xx error without message (CA3)', () => {
        expect(getErrorMessage(httpError(400, ''), FALLBACK)).toBe(FALLBACK);
        expect(getErrorMessage(httpError(400, { error: 'Bad Request' }), FALLBACK)).toBe(FALLBACK);
    });
});
