import { Ticket, TicketStatus, TicketPriority } from '../entities/Ticket';
import { TicketRepositoryPort, TicketFilters } from '../../ports/outbound/TicketRepositoryPort';
import { IdGeneratorPort } from '../../ports/outbound/IdGeneratorPort';
import { TicketValidator } from '../validators/TicketValidator';

export interface CreateTicketDTO {
  title: string;
  description?: string;
  priority?: TicketPriority;
  tags?: string[];
}

export class TicketService {
  constructor(
    private readonly ticketRepository: TicketRepositoryPort,
    private readonly idGenerator: IdGeneratorPort
  ) {}

  public async createTicket(dto: CreateTicketDTO): Promise<Ticket> {
    TicketValidator.validateTitle(dto.title);

    const now = new Date();
    const ticket = new Ticket({
      id: this.idGenerator.generate(),
      title: dto.title.trim(),
      description: dto.description || '',
      status: TicketStatus.Open,
      priority: dto.priority || TicketPriority.Medium,
      tags: dto.tags || [],
      createdAt: now,
      updatedAt: now,
    });

    await this.ticketRepository.save(ticket);
    return ticket;
  }

  public async getTicket(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findById(id);
    if (!ticket) {
      throw new Error(`Ticket with id ${id} not found`);
    }
    return ticket;
  }

  public async listTickets(filters?: TicketFilters): Promise<Ticket[]> {
    return this.ticketRepository.findAll(filters);
  }

  public async updateTicketStatus(id: string, newStatus: TicketStatus): Promise<Ticket> {
    const ticket = await this.getTicket(id);

    const updatedTicket = new Ticket({
      ...ticket,
      status: newStatus,
      updatedAt: new Date()
    });

    await this.ticketRepository.update(updatedTicket);
    return updatedTicket;
  }
}
