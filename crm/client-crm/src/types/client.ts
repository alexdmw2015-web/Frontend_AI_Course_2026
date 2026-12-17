export type ClientStatus = 'lead' | 'active' | 'inactive' | 'archived';

export interface Client {
	id: string;
	name: string;
	company: string;
	email: string;
	phone: string;
	status: ClientStatus;
	industry: string;
	accountOwner: string;
	value: number;
	nextFollowUpAt: string | null;
	notes: string;
	lastContactAt: string; // ISO date string
	isFavorite: boolean;
}

export type UpdateClientPayload = Omit<Client, 'id' | 'lastContactAt' | 'isFavorite'>;

export type ClientActivityType = 'call' | 'email' | 'meeting' | 'note';

export interface ClientActivity {
	id: string;
	clientId: string;
	type: ClientActivityType;
	title: string;
	notes: string;
	occurredAt: string;
}

export type SortOption = 'lastContactDesc' | 'lastContactAsc';
