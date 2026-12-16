import { expect } from "@playwright/test";
import { mailpitUrl } from "./services";

type Search = { messages: { ID: string }[] };
type Message = { Text: string };

/** The token in the sign-in link the API emailed to the address, as Mailpit caught it. */
export async function signInTokenFor(email: string): Promise<string> {
  let id = "";
  await expect
    .poll(
      async () => {
        const search = await get<Search>(
          `/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`,
        );
        id = search.messages[0]?.ID ?? "";
        return id;
      },
      { message: `no email reached ${email}`, timeout: 15_000 },
    )
    .not.toBe("");

  const { Text } = await get<Message>(`/api/v1/message/${id}`);
  const token = /#token=([\w-]+)/.exec(Text)?.[1];
  if (!token) throw new Error(`the email to ${email} has no sign-in link`);
  return token;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${mailpitUrl}${path}`);
  if (!response.ok) throw new Error(`Mailpit answered ${response.status} to ${path}`);
  return (await response.json()) as T;
}
