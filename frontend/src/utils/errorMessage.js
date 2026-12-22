const CLIENT_ERROR_MIN = 400;
const SERVER_ERROR_MIN = 500;

function isClientError(status) {
    return status >= CLIENT_ERROR_MIN && status < SERVER_ERROR_MIN;
}

function extractMessage(data) {
    if (typeof data === 'string') return data;
    if (typeof data?.message === 'string') return data.message;
    return '';
}

/**
 * Devuelve el mensaje que el backend envía con un error 4xx (texto plano o JSON con `message`).
 * Con 5xx, fallo de red o sin mensaje devuelve `fallback`, para no mostrar detalles técnicos del servidor.
 */
export function getErrorMessage(error, fallback) {
    const response = error?.response;
    if (!response || !isClientError(response.status)) return fallback;

    const message = extractMessage(response.data).trim();
    return message || fallback;
}
