const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;
const API_DELAY_MS = 500;

app.use(cors());
app.use(express.json());
app.use('/api', (req, res, next) => {
	setTimeout(next, API_DELAY_MS);
});

let clients = [
	{
		id: 'client-1',
		name: 'Maria Ivanova',
		company: 'Northstar Logistics',
		email: 'maria.ivanova@northstar.example',
		phone: '+1 555-0101',
		status: 'active',
		industry: 'Logistics',
		accountOwner: 'Alex Carter',
		value: 125000,
		nextFollowUpAt: '2026-05-28T10:00:00.000Z',
		notes: 'Interested in expanding the warehouse automation package.',
		lastContactAt: '2026-05-16T14:30:00.000Z',
		isFavorite: false
	},
	{
		id: 'client-2',
		name: 'Daniel Kim',
		company: 'BrightLayer Studio',
		email: 'daniel.kim@brightlayer.example',
		phone: '+1 555-0102',
		status: 'lead',
		industry: 'Design',
		accountOwner: 'Priya Shah',
		value: 42000,
		nextFollowUpAt: '2026-05-22T09:00:00.000Z',
		notes: 'Requested pricing for a small team pilot.',
		lastContactAt: '2026-05-19T11:15:00.000Z'
	},
	{
		id: 'client-3',
		name: 'Sofia Martins',
		company: 'Greenfield Health',
		email: 'sofia.martins@greenfield.example',
		phone: '+1 555-0103',
		status: 'inactive',
		industry: 'Healthcare',
		accountOwner: 'Alex Carter',
		value: 78000,
		nextFollowUpAt: '2026-06-03T15:00:00.000Z',
		notes: 'Paused rollout until the next budget cycle.',
		lastContactAt: '2026-04-29T13:45:00.000Z'
	},
	{
		id: 'client-4',
		name: 'Owen Brooks',
		company: 'Atlas Retail Group',
		email: 'owen.brooks@atlasretail.example',
		phone: '+1 555-0104',
		status: 'archived',
		industry: 'Retail',
		accountOwner: 'Jamie Lee',
		value: 31000,
		nextFollowUpAt: null,
		notes: 'Archived after contract ended.',
		lastContactAt: '2026-03-12T16:20:00.000Z'
	},
	{
		id: 'client-5',
		name: 'Amina Hassan',
		company: 'Nimbus Finance',
		email: 'amina.hassan@nimbus.example',
		phone: '+1 555-0105',
		status: 'active',
		industry: 'Financial Services',
		accountOwner: 'Priya Shah',
		value: 210000,
		nextFollowUpAt: '2026-05-24T12:30:00.000Z',
		notes: 'High-value account; prefers quarterly planning calls.',
		lastContactAt: '2026-05-18T09:40:00.000Z',
		isFavorite: false
	},
	{
		id: 'client-6',
		name: 'Lucas Nguyen',
		company: 'Vertex Manufacturing',
		email: 'lucas.nguyen@vertex.example',
		phone: '+1 555-0106',
		status: 'lead',
		industry: 'Manufacturing',
		accountOwner: 'Jamie Lee',
		value: 95000,
		nextFollowUpAt: '2026-05-26T14:00:00.000Z',
		notes: 'Evaluating CRM for sales and support teams.',
		lastContactAt: '2026-05-17T10:20:00.000Z'
	},
	{
		id: 'client-7',
		name: 'Elena Popescu',
		company: 'CloudBridge SaaS',
		email: 'elena.popescu@cloudbridge.example',
		phone: '+1 555-0107',
		status: 'active',
		industry: 'Technology',
		accountOwner: 'Alex Carter',
		value: 156000,
		nextFollowUpAt: '2026-05-30T11:00:00.000Z',
		notes: 'Renewal discussion scheduled for next month.',
		lastContactAt: '2026-05-20T08:45:00.000Z',
		isFavorite: false
	},
	{
		id: 'client-8',
		name: 'James Okafor',
		company: 'Summit Education',
		email: 'james.okafor@summit.example',
		phone: '+1 555-0108',
		status: 'inactive',
		industry: 'Education',
		accountOwner: 'Priya Shah',
		value: 54000,
		nextFollowUpAt: '2026-06-10T09:30:00.000Z',
		notes: 'Waiting on procurement approval before re-engaging.',
		lastContactAt: '2026-04-15T16:00:00.000Z'
	},
	{
		id: 'client-9',
		name: 'Isabella Rossi',
		company: 'Lumina Media',
		email: 'isabella.rossi@lumina.example',
		phone: '+1 555-0109',
		status: 'lead',
		industry: 'Media',
		accountOwner: 'Jamie Lee',
		value: 28000,
		nextFollowUpAt: '2026-05-23T15:30:00.000Z',
		notes: 'Inbound from webinar; interested in agency tier.',
		lastContactAt: '2026-05-19T17:00:00.000Z'
	},
	{
		id: 'client-10',
		name: 'Thomas Berg',
		company: 'Nordic Energy Co',
		email: 'thomas.berg@nordicenergy.example',
		phone: '+1 555-0110',
		status: 'archived',
		industry: 'Energy',
		accountOwner: 'Alex Carter',
		value: 185000,
		nextFollowUpAt: null,
		notes: 'Former enterprise client; moved to competitor in 2025.',
		lastContactAt: '2025-11-08T12:00:00.000Z'
	},
	{
		id: 'client-11',
		name: 'Yuki Tanaka',
		company: 'Pacific Imports Ltd',
		email: 'yuki.tanaka@pacificimports.example',
		phone: '+1 555-0111',
		status: 'active',
		industry: 'Import/Export',
		accountOwner: 'Priya Shah',
		value: 112000,
		nextFollowUpAt: '2026-05-27T13:00:00.000Z',
		notes: 'Needs multi-currency reporting in next release.',
		lastContactAt: '2026-05-18T14:15:00.000Z'
	},
	{
		id: 'client-12',
		name: 'Rachel Cohen',
		company: 'Urban Properties',
		email: 'rachel.cohen@urbanprops.example',
		phone: '+1 555-0112',
		status: 'lead',
		industry: 'Real Estate',
		accountOwner: 'Jamie Lee',
		value: 67000,
		nextFollowUpAt: '2026-05-25T10:00:00.000Z',
		notes: 'Demo completed; decision expected within two weeks.',
		lastContactAt: '2026-05-20T11:30:00.000Z'
	}
];

clients = clients.map((client) => ({
	...client,
	isFavorite: client.isFavorite ?? false
}));

let activities = [
	{
		id: 'activity-1',
		clientId: 'client-1',
		type: 'call',
		title: 'Discovery follow-up',
		notes: 'Reviewed implementation timeline and integration needs.',
		createdAt: '2026-05-16T14:30:00.000Z'
	},
	{
		id: 'activity-2',
		clientId: 'client-1',
		type: 'email',
		title: 'Sent proposal',
		notes: 'Shared revised pricing and next steps.',
		createdAt: '2026-05-17T08:10:00.000Z'
	},
	{
		id: 'activity-3',
		clientId: 'client-2',
		type: 'meeting',
		title: 'Pilot planning meeting',
		notes: 'Discussed team size, onboarding needs, and pilot goals.',
		createdAt: '2026-05-19T11:15:00.000Z'
	},
	{
		id: 'activity-4',
		clientId: 'client-5',
		type: 'note',
		title: 'Quarterly planning preference',
		notes: 'Client prefers calls near the end of each quarter.',
		createdAt: '2026-05-18T09:40:00.000Z'
	},
	{
		id: 'activity-5',
		clientId: 'client-3',
		type: 'email',
		title: 'Budget cycle check-in',
		notes: 'Sent reminder about resuming rollout in Q3.',
		createdAt: '2026-04-29T13:45:00.000Z'
	},
	{
		id: 'activity-6',
		clientId: 'client-6',
		type: 'call',
		title: 'Initial discovery call',
		notes: 'Mapped current tools and pain points for sales workflow.',
		createdAt: '2026-05-17T10:20:00.000Z'
	},
	{
		id: 'activity-7',
		clientId: 'client-6',
		type: 'email',
		title: 'Sent product overview',
		notes: 'Shared deck and case studies for manufacturing vertical.',
		createdAt: '2026-05-18T09:00:00.000Z'
	},
	{
		id: 'activity-8',
		clientId: 'client-7',
		type: 'meeting',
		title: 'Renewal prep session',
		notes: 'Aligned on success metrics and expansion opportunities.',
		createdAt: '2026-05-20T08:45:00.000Z'
	},
	{
		id: 'activity-9',
		clientId: 'client-7',
		type: 'note',
		title: 'Usage spike noted',
		notes: 'Seat count increased 20% since last quarter.',
		createdAt: '2026-05-19T14:00:00.000Z'
	},
	{
		id: 'activity-10',
		clientId: 'client-9',
		type: 'email',
		title: 'Webinar follow-up',
		notes: 'Sent agency pricing sheet and booking link for demo.',
		createdAt: '2026-05-19T17:00:00.000Z'
	},
	{
		id: 'activity-11',
		clientId: 'client-11',
		type: 'call',
		title: 'Feature requirements call',
		notes: 'Documented multi-currency and reporting needs.',
		createdAt: '2026-05-18T14:15:00.000Z'
	},
	{
		id: 'activity-12',
		clientId: 'client-11',
		type: 'meeting',
		title: 'Roadmap review',
		notes: 'Walked through upcoming release timeline.',
		createdAt: '2026-05-19T10:00:00.000Z'
	},
	{
		id: 'activity-13',
		clientId: 'client-12',
		type: 'meeting',
		title: 'Product demo',
		notes: 'Showed pipeline, reporting, and mobile app.',
		createdAt: '2026-05-20T11:30:00.000Z'
	},
	{
		id: 'activity-14',
		clientId: 'client-12',
		type: 'note',
		title: 'Decision timeline',
		notes: 'Stakeholder review planned for week of May 26.',
		createdAt: '2026-05-20T12:00:00.000Z'
	}
];

app.get('/api/clients', (req, res) => {
	res.json(clients);
});

app.get('/api/clients/:id', (req, res) => {
	const client = clients.find((item) => item.id === req.params.id);

	if (!client) {
		return res.status(404).json({ message: 'Client not found' });
	}

	return res.json(client);
});

app.put('/api/clients/:id', (req, res) => {
	const clientIndex = clients.findIndex((item) => item.id === req.params.id);

	if (clientIndex === -1) {
		return res.status(404).json({ message: 'Client not found' });
	}

	const updatedClient = {
		...clients[clientIndex],
		...req.body,
		id: clients[clientIndex].id,
		isFavorite: clients[clientIndex].isFavorite
	};

	clients[clientIndex] = updatedClient;

	return res.json(updatedClient);
});

app.patch('/api/clients/:id/favorite', (req, res) => {
	const clientIndex = clients.findIndex((item) => item.id === req.params.id);

	if (clientIndex === -1) {
		return res.status(404).json({ message: 'Client not found' });
	}

	if (typeof req.body.isFavorite !== 'boolean') {
		return res.status(400).json({ message: 'isFavorite must be a boolean' });
	}

	const updatedClient = {
		...clients[clientIndex],
		isFavorite: req.body.isFavorite
	};

	clients[clientIndex] = updatedClient;

	return res.json(updatedClient);
});

app.get('/api/clients/:id/activities', (req, res) => {
	const clientActivities = activities.filter((activity) => activity.clientId === req.params.id);

	res.json(clientActivities);
});

app.listen(PORT, () => {
	console.log(`CRM API server running at http://localhost:${PORT}/api`);
});
