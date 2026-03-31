import { Command } from 'commander';
import { TicketService } from '../../domain/services/TicketService';
import { TicketPriority, TicketStatus } from '../../domain/entities/Ticket';
import { TicketValidator } from '../../domain/validators/TicketValidator';

export function setupCLI(ticketService: TicketService): Command {
  const program = new Command();

  program
    .name('tickets')
    .description('CLI to manage tickets locally using Hexagonal Architecture')
    .version('1.0.0');

  program.command('create')
    .description('Create a new ticket')
    .argument('<title>', 'Title of the ticket')
    .option('-d, --description <desc>', 'Description of the ticket')
    .option('-p, --priority <priority>', 'Ticket priority (LOW, MEDIUM, HIGH, CRITICAL)')
    .option('-t, --tags <tags>', 'Comma separated list of tags')
    .action(async (title, options) => {
      try {
        let priority: TicketPriority | undefined;
        if (options.priority) {
          priority = TicketValidator.validatePriority(options.priority);
        }
        const tags = options.tags ? options.tags.split(',').map((t: string) => t.trim()) : [];

        const ticket = await ticketService.createTicket({
          title,
          description: options.description,
          priority,
          tags,
        });

        console.log(`✅ Created ticket: ${ticket.id}`);
        console.log(`   Title: ${ticket.title}`);
        console.log(`   Status: ${ticket.status}`);
        console.log(`   Priority: ${ticket.priority}`);
        if (ticket.tags.length > 0) {
          console.log(`   Tags: ${ticket.tags.join(', ')}`);
        }
      } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
        process.exitCode = 1;
      }
    });

  program.command('list')
    .description('List all tickets')
    .option('-s, --status <status>', 'Filter by status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)')
    .option('-p, --priority <priority>', 'Filter by priority (LOW, MEDIUM, HIGH, CRITICAL)')
    .option('-t, --tags <tags>', 'Filter by tags (comma separated)')
    .action(async (options) => {
      try {
        // Validate enums before passing to the domain
        const filters: {
          status?: TicketStatus;
          priority?: TicketPriority;
          tags?: string[];
        } = {};

        if (options.status) {
          filters.status = TicketValidator.validateStatus(options.status);
        }
        if (options.priority) {
          filters.priority = TicketValidator.validatePriority(options.priority);
        }
        if (options.tags) {
          filters.tags = options.tags.split(',').map((t: string) => t.trim());
        }

        const tickets = await ticketService.listTickets(
          Object.keys(filters).length > 0 ? filters : undefined
        );

        if (tickets.length === 0) {
          console.log('No tickets found.');
          return;
        }

        console.table(tickets.map(t => ({
          ID: t.id,
          Title: t.title,
          Status: t.status,
          Priority: t.priority,
          Tags: t.tags.join(', ')
        })));
      } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
        process.exitCode = 1;
      }
    });

  program.command('show')
    .description('Show details of a specific ticket')
    .argument('<id>', 'ID of the ticket')
    .action(async (id) => {
      try {
        const ticket = await ticketService.getTicket(id);
        console.log(JSON.stringify(ticket, null, 2));
      } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
        process.exitCode = 1;
      }
    });

  program.command('update')
    .description('Update ticket status')
    .argument('<id>', 'ID of the ticket')
    .argument('<status>', 'New status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)')
    .action(async (id, status) => {
      try {
        const validatedStatus = TicketValidator.validateStatus(status);
        const updatedTicket = await ticketService.updateTicketStatus(id, validatedStatus);
        console.log(`✅ Updated ticket ${updatedTicket.id} → ${updatedTicket.status}`);
      } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
        process.exitCode = 1;
      }
    });

  return program;
}
