import { BASE_URL } from "../constants";

export const USER_URL = `${BASE_URL}/user`;

export const getUser = async () => {
  const response = await fetch(USER_URL);
  return response.json();
};
