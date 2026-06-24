import {
  TelegramMessageOptions,
  telegramMessageOptionsSchema,
  TelegramMessageOutput,
  telegramMessageOutputSchema,
  telegramSendMessageRequestSchema,
  telegramSendMessageResponseSchema,
} from "./schemas";

export async function sendTelegramMessage(
  input: TelegramMessageOptions,
): Promise<TelegramMessageOutput> {
  const parseInput = telegramMessageOptionsSchema.parse(input);
  const requestBody = telegramSendMessageRequestSchema.parse({
    chat_id: parseInput.chatId,
    text: parseInput.message,
  });

  const response = await fetch(
    `https://api.telegram.org/bot${parseInput.botToken}/sendMessage`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: await Response.json(requestBody).text(),
    },
  );

  const data = telegramSendMessageResponseSchema.parse(await response.json());
  if (!response.ok || !data.ok || !data.result) {
    throw new Error(data.description ?? "Telegram message request failed");
  }

  return telegramMessageOutputSchema.parse({
    ok: true,
    chatId: parseInput.chatId,
    messageId: data.result.message_id,
  });
}
