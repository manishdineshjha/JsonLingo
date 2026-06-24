import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  health() {
    return {
      status: 'ok',
      service: 'ai-json-translator',
      timestamp: new Date().toISOString(),
    };
  }
}
