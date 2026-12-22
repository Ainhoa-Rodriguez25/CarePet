import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from './LoginPage';

const login = vi.fn();

vi.mock('../hooks/useAuth', () => ({
    useAuth: () => ({ login }),
}));

const INVALID_CREDENTIALS_MESSAGE = 'Email o contraseña incorrectos.';
const LOGIN_FALLBACK_MESSAGE = 'No se ha podido iniciar sesión. Inténtalo de nuevo.';

function httpError(status, data) {
    return Object.assign(new Error(`Request failed with status code ${status}`), { response: { status, data } });
}

function renderPage() {
    return render(
        <MemoryRouter>
            <LoginPage />
        </MemoryRouter>
    );
}

async function submitCredentials() {
    await userEvent.type(screen.getByPlaceholderText('tu@email.com'), 'ana@email.com');
    await userEvent.type(screen.getByPlaceholderText('••••••••'), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
}

describe('LoginPage login errors', () => {
    afterEach(() => {
        vi.clearAllMocks();
    });

    it('shows the plain-text backend message when the credentials are wrong (CA1)', async () => {
        login.mockRejectedValue(httpError(400, INVALID_CREDENTIALS_MESSAGE));
        renderPage();

        await submitCredentials();

        expect(await screen.findByText(INVALID_CREDENTIALS_MESSAGE)).toBeInTheDocument();
    });

    it('shows the generic message when the network fails (CA3)', async () => {
        login.mockRejectedValue(new Error('Network Error'));
        renderPage();

        await submitCredentials();

        expect(await screen.findByText(LOGIN_FALLBACK_MESSAGE)).toBeInTheDocument();
    });
});
