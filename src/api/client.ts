import { HttpError } from "./errors";

export const fetchJson = async (
    url: string,
    options?: RequestInit,
): Promise<unknown> => {
    const response = await fetch(url, options);

    if (!response.ok) {
        const body = await response
            .json()
            .catch((error: unknown) => {
                if (options?.signal?.aborted) throw error;
                return undefined;
            });

        throw new HttpError(response.status, body);
    }

    return response.json();
};
