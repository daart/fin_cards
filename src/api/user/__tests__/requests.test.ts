/** @jest-environment node */

import { ZodError } from "zod";
import { HttpError } from "../../errors";
import { getUser } from "../requests";

describe("getUser", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([true, false])(
    "accepts a boolean premium value of %s",
    async (premium) => {
      const user = { premium };
      jest.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(user));

      await expect(getUser()).resolves.toEqual(user);
    }
  );

  it.each([{ premium: "false" }, {}])(
    "rejects an invalid user body %j",
    async (body) => {
      jest.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));

      await expect(getUser()).rejects.toBeInstanceOf(ZodError);
    }
  );

  it("reports a forbidden response as an HTTP error", async () => {
    const body = { message: "Forbidden" };
    const response = Response.json(body, { status: 403 });
    jest.spyOn(globalThis, "fetch").mockResolvedValue(response);

    const request = getUser();

    await expect(request).rejects.toBeInstanceOf(HttpError);
    await expect(request).rejects.toMatchObject({ status: 403, body });
  });
});
