import { QueryClient } from "@tanstack/react-query";
import { HttpError } from "./errors";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: (failureCount, error) => {
                if (error instanceof HttpError) {
                    return error.status >= 500 && failureCount < 2;
                }

                return false;
            },
        },
        mutations: {
            retry: false,
        },
    },
});