export enum TicketStatus {
  Open = 'OPEN',
  InProgress = 'IN_PROGRESS',
  Resolved = 'RESOLVED',
  Closed = 'CLOSED'
}

export enum TicketPriority {
  Low = 'LOW',
  Medium = 'MEDIUM',
  High = 'HIGH',
  Critical = 'CRITICAL'
}

export interface TicketProps {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export class Ticket {
  public readonly id: string;
  public readonly title: string;
  public readonly description: string;
  public readonly status: TicketStatus;
  public readonly priority: TicketPriority;
  public readonly tags: string[];
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  constructor(props: TicketProps) {
    this.id = props.id;
    this.title = props.title;
    this.description = props.description;
    this.status = props.status;
    this.priority = props.priority;
    this.tags = props.tags || [];
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
