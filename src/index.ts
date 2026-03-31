#!/usr/bin/env node

import { JsonTicketRepository } from './adapters/secondary/JsonTicketRepository';
import { UuidGenerator } from './adapters/secondary/UuidGenerator';
import { TicketService } from './domain/services/TicketService';
import { setupCLI } from './adapters/primary/cli';
import * as path from 'path';
import * as fs from 'fs';

async function bootstrap() {
  const dataPath = path.resolve(process.cwd(), 'data');
  const ticketsFilePath = path.join(dataPath, 'tickets.json');

  // Ensure the data directory exists
  if (!fs.existsSync(dataPath)) {
    fs.mkdirSync(dataPath, { recursive: true });
  }

  // Wire up dependencies (Dependency Injection)
  const ticketRepository = new JsonTicketRepository(ticketsFilePath);
  const idGenerator = new UuidGenerator();
  const ticketService = new TicketService(ticketRepository, idGenerator);
  const cli = setupCLI(ticketService);

  // Parse arguments and execute command
  cli.parse(process.argv);
}

bootstrap().catch(error => {
  console.error('Fatal error during bootstrap:', error);
  process.exit(1);
});
