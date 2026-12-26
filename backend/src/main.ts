import "reflect-metadata";
import { Body, Controller, Get, HttpCode, HttpException, Module, Post } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { readFileSync, statSync } from "node:fs";
import { parseEnv } from "node:util";
import { generateSpec, provider } from "./groq";
import { readDescription, SpecError } from "./spec";

const config = {
  ...(statSync(".env", { throwIfNoEntry: false })?.isFile() ? parseEnv(readFileSync(".env", "utf8")) : {}),
  ...process.env,
};

@Controller("api")
class SpecController {
  @Get("health")
  health() {
    return { provider };
  }

  @Post("spec")
  @HttpCode(200)
  async create(@Body() body: unknown) {
    try {
      return await generateSpec(readDescription(body), config);
    } catch (error) {
      if (error instanceof SpecError) throw new HttpException(error.message, error.status);
      throw error;
    }
  }
}

@Module({ controllers: [SpecController] })
class AppModule {}

export async function createApp() {
  return NestFactory.create(AppModule);
}

if (require.main === module) {
  void createApp().then(app => app.listen(3001, "0.0.0.0"));
}
