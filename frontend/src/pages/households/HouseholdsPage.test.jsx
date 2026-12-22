import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import HouseholdsPage from './HouseholdsPage';
import householdService from '../../services/householdService.js';

vi.mock('../../hooks/useAuth.js', () => ({
    useAuth: () => ({ user: { id: 7, name: 'Ana', email: 'ana@email.com' } }),
}));

vi.mock('../../services/householdService.js', () => ({
    default: {
        getHouseholdByUser: vi.fn(),
        deleteHousehold: vi.fn(),
    },
}));

const CURRENT_USER_ID = 7;
const HOUSEHOLD = {
    id: 3,
    name: 'Casa de Ana',
    description: 'Hogar principal',
    createdAt: '2026-01-15T10:00:00',
};
const DELETE_ERROR_MESSAGE = 'No se ha podido eliminar el hogar. Inténtalo de nuevo.';

function renderPage() {
    return render(
        <MemoryRouter>
            <HouseholdsPage />
        </MemoryRouter>
    );
}

async function clickDeleteButton() {
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar' }));
}

describe('HouseholdsPage household deletion', () => {
    beforeEach(() => {
        householdService.getHouseholdByUser.mockResolvedValue([HOUSEHOLD]);
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.clearAllMocks();
    });

    it('deletes the household with its id and the current user id when the user confirms (CA1)', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        householdService.deleteHousehold.mockResolvedValue(undefined);
        renderPage();

        await clickDeleteButton();

        expect(householdService.deleteHousehold).toHaveBeenCalledWith(HOUSEHOLD.id, CURRENT_USER_ID);
        await waitFor(() => expect(screen.queryByText(HOUSEHOLD.name)).not.toBeInTheDocument());
    });

    it('keeps the household and shows an error when the backend rejects the deletion (CA2)', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        householdService.deleteHousehold.mockRejectedValue(new Error('Request failed with status code 400'));
        renderPage();

        await clickDeleteButton();

        expect(await screen.findByText(DELETE_ERROR_MESSAGE)).toBeInTheDocument();
        expect(screen.getByText(HOUSEHOLD.name)).toBeInTheDocument();
    });

    it('sends no request and keeps the household when the user cancels the confirmation (CA3)', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(false);
        renderPage();

        await clickDeleteButton();

        expect(householdService.deleteHousehold).not.toHaveBeenCalled();
        expect(screen.getByText(HOUSEHOLD.name)).toBeInTheDocument();
    });
});
