import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MedicationDetailPage from './MedicationDetailPage';
import medicationService from '../../services/medicationService';

vi.mock('../../hooks/useAuth', () => ({
    useAuth: () => ({ user: { id: 7, name: 'Ana', email: 'ana@email.com' } }),
}));

vi.mock('../../services/medicationService', () => ({
    default: {
        getMedicationById: vi.fn(),
        getMedicationHistory: vi.fn(),
        logMedication: vi.fn(),
    },
}));

const MEDICATION = {
    id: 5,
    name: 'Apoquel',
    dosage: '1 comprimido',
    frequency: 'every_12h',
    active: true,
};
const DAILY_LIMIT_MESSAGE = 'Hoy ya se han registrado todas las tomas permitidas de este medicamento (máximo: 2 al día).';
const LOG_FALLBACK_MESSAGE = 'No se ha podido registrar la toma. Inténtalo de nuevo.';

function httpError(status, data) {
    return Object.assign(new Error(`Request failed with status code ${status}`), { response: { status, data } });
}

function renderPage() {
    return render(
        <MemoryRouter initialEntries={[`/medications/${MEDICATION.id}`]}>
            <Routes>
                <Route path="/medications/:id" element={<MedicationDetailPage />} />
            </Routes>
        </MemoryRouter>
    );
}

async function submitLog() {
    await userEvent.click(await screen.findByRole('button', { name: '+ Registrar toma' }));
    await userEvent.click(screen.getByRole('button', { name: 'Registrar toma' }));
}

describe('MedicationDetailPage log submission errors', () => {
    beforeEach(() => {
        medicationService.getMedicationById.mockResolvedValue(MEDICATION);
        medicationService.getMedicationHistory.mockResolvedValue([]);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('shows the backend message when the daily limit is reached (CA1)', async () => {
        medicationService.logMedication.mockRejectedValue(httpError(400, DAILY_LIMIT_MESSAGE));
        renderPage();

        await submitLog();

        expect(await screen.findByText(DAILY_LIMIT_MESSAGE)).toBeInTheDocument();
    });

    it('shows the generic message when the server fails (CA3)', async () => {
        medicationService.logMedication.mockRejectedValue(httpError(500, 'Internal Server Error'));
        renderPage();

        await submitLog();

        expect(await screen.findByText(LOG_FALLBACK_MESSAGE)).toBeInTheDocument();
        expect(screen.queryByText('Internal Server Error')).not.toBeInTheDocument();
    });
});
