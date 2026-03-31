import { Ticket } from '../../domain/entities/Ticket';
import { TicketRepositoryPort, TicketFilters } from '../../ports/outbound/TicketRepositoryPort';
import { promises as fs } from 'fs';
import * as path from 'path';

export class JsonTicketRepository implements TicketRepositoryPort {
  private filePath: string;
  private initialized: Promise<void>;

  constructor(filePath: string) {
    this.filePath = path.resolve(filePath);
    // Store the promise so all operations can await it before proceeding
    this.initialized = this.initFile();
  }

  private async initFile(): Promise<void> {
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, JSON.stringify([]), 'utf-8');
    }
  }

  private async readTickets(): Promise<Ticket[]> {
    await this.initialized; // Ensure file exists before reading
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(data);
      return parsed.map((item: any) => new Ticket({
        ...item,
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt)
      }));
    } catch {
      return [];
    }
  }

  private async writeTickets(tickets: Ticket[]): Promise<void> {
    await this.initialized;
    await fs.writeFile(this.filePath, JSON.stringify(tickets, null, 2), 'utf-8');
  }

  public async save(ticket: Ticket): Promise<void> {
    const tickets = await this.readTickets();
    tickets.push(ticket);
    await this.writeTickets(tickets);
  }

  public async findById(id: string): Promise<Ticket | null> {
    const tickets = await this.readTickets();
    return tickets.find(t => t.id === id) || null;
  }

  public async findAll(filters?: TicketFilters): Promise<Ticket[]> {
    let tickets = await this.readTickets();

    if (filters) {
      if (filters.status) {
        tickets = tickets.filter(t => t.status === filters.status);
      }
      if (filters.priority) {
        tickets = tickets.filter(t => t.priority === filters.priority);
      }
      if (filters.tags && filters.tags.length > 0) {
        tickets = tickets.filter(t =>
          filters.tags!.every(tag => t.tags.includes(tag))
        );
      }
    }

    return tickets;
  }

  public async update(ticket: Ticket): Promise<void> {
    const tickets = await this.readTickets();
    const index = tickets.findIndex(t => t.id === ticket.id);

    if (index === -1) {
      throw new Error(`Cannot update: Ticket with id ${ticket.id} not found.`);
    }

    tickets[index] = ticket;
    await this.writeTickets(tickets);
  }
}
