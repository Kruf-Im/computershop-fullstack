
export const getErrorMessage = (ex, messagesStatus = {}, fallbackMessage = "Сталася помилка") => {
    const status = ex.response?.status;
    return messagesStatus[status] ?? fallbackMessage;
}