import { z } from "zod";
import type { User } from "../../interfaces/User";
import { fetchJson } from "../client";
import { BASE_URL } from "../constants";

export const USER_URL = `${BASE_URL}/user`;

const userSchema = z.object({ premium: z.boolean() });

export const getUser = async (signal?: AbortSignal): Promise<User> => {
  const data = await fetchJson(USER_URL, { signal });
  return userSchema.parse(data);
};
