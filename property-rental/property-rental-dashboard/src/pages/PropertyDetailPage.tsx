import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PropertyImage } from '../components/properties/PropertyImage';
import { PropertyStatusBadge } from '../components/properties/PropertyStatusBadge';
import { PropertyTypeBadge } from '../components/properties/PropertyTypeBadge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Select } from '../components/ui/Select';
import { useProperty } from '../hooks/useProperty';
import type { Property, PropertyStatus } from '../types/property';
import { PROPERTY_STATUSES, STATUS_LABELS } from '../utils/constants';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';

interface StatusEditorProps {
	property: Property;
	updating: boolean;
	updateError: string | null;
	onSave: (status: PropertyStatus) => Promise<unknown>;
}

function StatusEditor({ property, updating, updateError, onSave }: StatusEditorProps) {
	const [status, setStatus] = useState(property.status);
	const [saved, setSaved] = useState(false);
	const statusChanged = status !== property.status;

	const handleSave = async () => {
		if (!statusChanged) return;
		await onSave(status);
		setSaved(true);
		setTimeout(() => setSaved(false), 3000);
	};

	return (
		<Card>
			<h2 className='text-base font-semibold text-slate-900'>Update Status</h2>
			<p className='mt-1 text-sm text-slate-500'>Change the rental status for this property.</p>

			<div className='mt-4'>
				<Select
					label='Status'
					value={status}
					onChange={(e) => setStatus(e.target.value as PropertyStatus)}
					options={PROPERTY_STATUSES.map((s) => ({
						value: s,
						label: STATUS_LABELS[s]
					}))}
				/>
			</div>

			<div className='mt-4 flex items-center gap-3'>
				<Button onClick={handleSave} disabled={!statusChanged || updating} loading={updating}>
					Save status
				</Button>
				{saved && <span className='text-sm font-medium text-emerald-600'>Status updated successfully</span>}
			</div>
			{updateError && <p className='mt-2 text-sm text-red-600'>{updateError}</p>}
		</Card>
	);
}

interface NotesEditorProps {
	property: Property;
	onSave: (text: string, noteId?: string) => Promise<unknown>;
	onAdd: (text: string) => Promise<unknown>;
	onDelete: (noteId: string) => Promise<unknown>;
}

function NotesEditor({ property, onSave, onAdd, onDelete }: NotesEditorProps) {
	const [newNoteText, setNewNoteText] = useState('');
	const [adding, setAdding] = useState(false);
	const [addError, setAddError] = useState<string | null>(null);
	const [added, setAdded] = useState(false);
	const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
	const [editText, setEditText] = useState('');
	const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
	const [pendingNoteAction, setPendingNoteAction] = useState<{ noteId: string; type: 'save' | 'delete' } | null>(
		null
	);
	const [noteActionError, setNoteActionError] = useState<string | null>(null);
	const [noteActionSuccess, setNoteActionSuccess] = useState<string | null>(null);
	const trimmedNewNoteText = newNoteText.trim();

	const handleAdd = async () => {
		if (!trimmedNewNoteText || adding) return;
		setAdding(true);
		setAddError(null);
		setAdded(false);

		try {
			await onAdd(trimmedNewNoteText);
			setNewNoteText('');
			setAdded(true);
			setTimeout(() => setAdded(false), 3000);
		} catch (error) {
			setAddError(error instanceof Error ? error.message : 'Unable to add note');
		} finally {
			setAdding(false);
		}
	};

	const handleSave = async (noteId: string) => {
		const trimmedText = editText.trim();
		if (!trimmedText || pendingNoteAction) return;
		setPendingNoteAction({ noteId, type: 'save' });
		setNoteActionError(null);
		setNoteActionSuccess(null);

		try {
			await onSave(trimmedText, noteId);
			setEditingNoteId(null);
			setNoteActionSuccess('Note updated successfully');
		} catch (error) {
			setNoteActionError(error instanceof Error ? error.message : 'Unable to update note');
		} finally {
			setPendingNoteAction(null);
		}
	};

	const handleDelete = async (noteId: string) => {
		if (pendingNoteAction) return;
		setPendingNoteAction({ noteId, type: 'delete' });
		setNoteActionError(null);
		setNoteActionSuccess(null);

		try {
			await onDelete(noteId);
			setConfirmDeleteId(null);
			setNoteActionSuccess('Note deleted successfully');
		} catch (error) {
			setNoteActionError(error instanceof Error ? error.message : 'Unable to delete note');
		} finally {
			setPendingNoteAction(null);
		}
	};

	return (
		<Card>
			<h2 className='text-base font-semibold text-slate-900'>Property Notes</h2>
			<p className='mt-1 text-sm text-slate-500'>View the note history or add a new note for this property.</p>

			<section className='mt-4' aria-label='Notes history'>
				<h3 className='text-sm font-semibold text-slate-900'>Notes history</h3>
				{property.notes?.length ? (
					<ul className='mt-3 space-y-2'>
						{property.notes.map((note) => (
							<li key={note.id} className='rounded-lg bg-slate-50 px-3 py-2'>
								{editingNoteId === note.id ? (
									<>
										<textarea
											aria-label='Edit note'
											className='w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20'
											rows={3}
											value={editText}
											onChange={(event) => setEditText(event.target.value)}
										/>
										<div className='mt-3 flex flex-wrap items-center gap-2'>
											<Button
												onClick={() => handleSave(note.id)}
												disabled={!editText.trim() || pendingNoteAction !== null}
												loading={pendingNoteAction?.noteId === note.id && pendingNoteAction.type === 'save'}
											>
												Save changes
											</Button>
											<Button
												variant='secondary'
												onClick={() => setEditingNoteId(null)}
												disabled={pendingNoteAction !== null}
											>
												Cancel edit
											</Button>
										</div>
									</>
								) : (
									<>
										<p className='text-sm text-slate-700'>{note.text}</p>
										<time className='mt-1 block text-xs text-slate-400' dateTime={note.createdAt}>
											{formatDateTime(note.createdAt)}
										</time>
										<div className='mt-2 flex flex-wrap items-center gap-2'>
											<Button
												variant='ghost'
												onClick={() => {
													setEditingNoteId(note.id);
													setEditText(note.text);
													setNoteActionError(null);
												}}
												disabled={pendingNoteAction !== null}
											>
												Edit note
											</Button>
											{confirmDeleteId === note.id ? (
												<>
													<span className='text-sm text-slate-600'>Delete this note?</span>
													<Button
														variant='secondary'
														onClick={() => setConfirmDeleteId(null)}
														disabled={pendingNoteAction !== null}
													>
														Cancel
													</Button>
													<Button
														onClick={() => handleDelete(note.id)}
														disabled={pendingNoteAction !== null}
														loading={
															pendingNoteAction?.noteId === note.id &&
															pendingNoteAction.type === 'delete'
														}
													>
														Confirm delete
													</Button>
												</>
											) : (
												<Button
													variant='ghost'
													onClick={() => setConfirmDeleteId(note.id)}
													disabled={pendingNoteAction !== null}
												>
													Delete note
												</Button>
											)}
										</div>
									</>
								)}
							</li>
						))}
					</ul>
				) : (
					<p className='mt-2 text-sm text-slate-500'>No notes yet.</p>
				)}
			</section>
			{noteActionError && <p className='mt-2 text-sm text-red-600'>{noteActionError}</p>}
			{noteActionSuccess && <p className='mt-2 text-sm text-emerald-600'>{noteActionSuccess}</p>}

			<h3 className='mt-6 text-sm font-semibold text-slate-900'>Add a note</h3>
			<textarea
				aria-label='New note'
				className='mt-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20'
				rows={3}
				value={newNoteText}
				onChange={(e) => {
					setNewNoteText(e.target.value);
					setAdded(false);
				}}
				placeholder='Enter a new note...'
			/>

			<div className='mt-4 flex items-center gap-3'>
				<Button onClick={handleAdd} disabled={!trimmedNewNoteText || adding} loading={adding}>
					Add note
				</Button>
				{added && <span className='text-sm font-medium text-emerald-600'>Note added successfully</span>}
			</div>
			{addError && <p className='mt-2 text-sm text-red-600'>{addError}</p>}
		</Card>
	);
}

export function PropertyDetailPage() {
	const { id } = useParams<{ id: string }>();
	const { property, loading, error, updating, updateError, refetch, updateStatus, saveNote, addNote, deleteNote } =
		useProperty(id);

	if (loading) {
		return <LoadingSpinner label='Loading property details...' />;
	}

	if (error) {
		const isNotFound = error.toLowerCase().includes('not found');
		if (isNotFound) {
			return (
				<EmptyState
					title='Property not found'
					description="The property you're looking for doesn't exist or may have been removed."
					actionLabel='Back to properties'
					onAction={() => window.location.assign('/properties')}
				/>
			);
		}
		return <ErrorState message={error} onRetry={refetch} />;
	}

	if (!property) return null;

	return (
		<div>
			<div className='mb-6'>
				<Link
					to='/properties'
					className='inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700'
				>
					<svg className='h-4 w-4' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
						<path strokeLinecap='round' strokeLinejoin='round' d='M15 19l-7-7 7-7' />
					</svg>
					Back to properties
				</Link>
			</div>

			<div className='overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'>
				<div className='aspect-21/9 max-h-80 overflow-hidden bg-slate-100'>
					<PropertyImage src={property.image} alt={property.title} />
				</div>

				<div className='p-6'>
					<div className='mb-4 flex flex-wrap items-center gap-2'>
						<PropertyStatusBadge status={property.status} />
						<PropertyTypeBadge type={property.propertyType} />
					</div>

					<h1 className='text-2xl font-semibold text-slate-900'>{property.title}</h1>
					<p className='mt-1 text-slate-500'>{property.address}</p>

					<div className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
						<Card padding='sm'>
							<p className='text-xs font-medium text-slate-500'>Monthly Rent</p>
							<p className='mt-1 text-xl font-semibold text-slate-900'>{formatCurrency(property.price)}</p>
						</Card>
						<Card padding='sm'>
							<p className='text-xs font-medium text-slate-500'>Owner</p>
							<p className='mt-1 text-sm font-medium text-slate-900'>{property.owner}</p>
						</Card>
						<Card padding='sm'>
							<p className='text-xs font-medium text-slate-500'>Property Type</p>
							<p className='mt-1 text-sm font-medium text-slate-900 capitalize'>{property.propertyType}</p>
						</Card>
						<Card padding='sm'>
							<p className='text-xs font-medium text-slate-500'>Last Updated</p>
							<p className='mt-1 text-sm font-medium text-slate-900'>{formatDateTime(property.lastUpdated)}</p>
						</Card>
					</div>
				</div>
			</div>

			<div className='mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2'>
				<StatusEditor
					key={`status-${property.id}-${property.lastUpdated}`}
					property={property}
					updating={updating}
					updateError={updateError}
					onSave={updateStatus}
				/>
				<NotesEditor
					key={`notes-${property.id}-${property.lastUpdated}`}
					property={property}
					onSave={saveNote}
					onAdd={addNote}
					onDelete={deleteNote}
				/>
			</div>
		</div>
	);
}
