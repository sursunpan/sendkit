import { Command } from "commander";
import { homedir } from "node:os";
import { z } from "zod";
import { dirname, join } from "node:path";
import { sendTelegramMessage } from "sendkit-core";
import {
  existsSync,
  mkdirSync,
  readFile,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { error } from "node:console";

const program = new Command();
const configPath = join(homedir(), ".config", "sendkit", "config.json");
const cliConfigSchema = z.object({
  telegramBotToken: z.string().min(1).optional(),
});

function writeTelegramBotToken(token: string) {
  mkdirSync(dirname(configPath), { recursive: true });
  writeFileSync(
    configPath,
    `${JSON.stringify({ telegramBotToken: token }, null, 2)}\n`,
    {
      mode: 0o600,
    },
  );
}

function getTelegramBotToken() {
  if (!existsSync(configPath)) {
    throw new Error("Telegram bot token is required. Run `sendkit init");
  }

  const config = cliConfigSchema.parse(
    JSON.parse(readFileSync(configPath, "utf-8")),
  );

  const token = config.telegramBotToken;

  if (!token) {
    throw new Error("Telegram bot token is required. Run `sendkit init");
  }

  return token;
}

program
  .name("Sendkit")
  .description("Sendkit tutorial CLI backed by sendkit-core");

program
  .command("init")
  .description("Configure Sendkit CLI local settings")
  .requiredOption("--telegram-bot-token <botToken>", "Telegram bot token")
  .action(async (options: { telegramBotToken: string }) => {
    writeTelegramBotToken(options.telegramBotToken);
    console.log(`Save SendKit CLI config to ${configPath}`);
  });

program
  .command("telegram")
  .description("Send a Telegram message")
  .argument("<chatId>", "Telegram chat Id")
  .argument("<message>", "Message Text to send")
  .action(async (chatId: string, message: string) => {
    const result = await sendTelegramMessage({
      botToken: getTelegramBotToken(),
      chatId,
      message,
    });

    console.log(JSON.stringify(result));
  });

await program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
