import { Ticket, TicketStatus } from '../../domain/entities/Ticket';
import { TicketFilters } from '../outbound/TicketRepositoryPort';

export interface CreateTicketInput {
  title: string;
  description?: string;
  priority?: string;
  tags?: string[];
}

/**
 * Primary (Inbound) Port: Entry point into the application.
 * Defines the use cases that the application exposes to the outside world.
 * Primary adapters (CLI, REST, etc.) should program against this interface.
 */
export interface TicketUseCasePort {
  createTicket(input: CreateTicketInput): Promise<Ticket>;
  getTicket(id: string): Promise<Ticket>;
  listTickets(filters?: TicketFilters): Promise<Ticket[]>;
  updateTicketStatus(id: string, newStatus: TicketStatus): Promise<Ticket>;
}
