export class HttpError extends Error {
    public readonly status: number;
    public readonly body: unknown;

    constructor(status: number, body: unknown) {
        super(`HTTP request failed: ${status}`);

        this.name = "HttpError";
        this.status = status;
        this.body = body;
    }
}