import { Ticket, TicketStatus, TicketPriority } from '../../domain/entities/Ticket';

export interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
  tags?: string[];
}

/**
 * Secondary (Outbound) Port: How the domain reaches the outside world.
 * The domain defines this contract; an adapter implements it.
 */
export interface TicketRepositoryPort {
  save(ticket: Ticket): Promise<void>;
  findById(id: string): Promise<Ticket | null>;
  findAll(filters?: TicketFilters): Promise<Ticket[]>;
  update(ticket: Ticket): Promise<void>;
}
