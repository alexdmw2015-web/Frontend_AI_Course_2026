import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { Client, ClientStatus, UpdateClientPayload } from '../../types/client'
import styles from './ClientForm.module.css'

interface Props {
  client: Client
  isSaving: boolean
  onCancel: () => void
  onSubmit: (payload: UpdateClientPayload) => Promise<void>
}

type FormValues = {
  [K in keyof UpdateClientPayload]: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const STATUS_OPTIONS: ClientStatus[] = ['lead', 'active', 'inactive', 'archived']

function toInputDateTime(iso: string | null): string {
  if (!iso) return ''

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''

  return date.toISOString().slice(0, 16)
}

function toFormValues(client: Client): FormValues {
  return {
    name: client.name,
    company: client.company,
    email: client.email,
    phone: client.phone,
    status: client.status,
    industry: client.industry,
    accountOwner: client.accountOwner,
    value: String(client.value),
    nextFollowUpAt: toInputDateTime(client.nextFollowUpAt),
    notes: client.notes,
  }
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const value = Number(values.value)

  if (!values.name.trim()) errors.name = 'Name is required'
  if (!values.company.trim()) errors.company = 'Company is required'
  if (!values.email.trim()) errors.email = 'Email is required'
  if (values.email.trim() && !emailPattern.test(values.email.trim())) {
    errors.email = 'Enter a valid email'
  }
  if (!values.phone.trim()) errors.phone = 'Phone is required'
  if (!values.status.trim()) errors.status = 'Status is required'
  if (!values.industry.trim()) errors.industry = 'Industry is required'
  if (!values.accountOwner.trim()) errors.accountOwner = 'Account owner is required'
  if (values.value.trim() === '' || Number.isNaN(value) || value < 0) {
    errors.value = 'Value must be a non-negative number'
  }

  return errors
}

function toPayload(values: FormValues): UpdateClientPayload {
  const nextFollowUpAt = values.nextFollowUpAt
    ? new Date(values.nextFollowUpAt).toISOString()
    : null

  return {
    name: values.name.trim(),
    company: values.company.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    status: values.status as ClientStatus,
    industry: values.industry.trim(),
    accountOwner: values.accountOwner.trim(),
    value: Number(values.value),
    nextFollowUpAt,
    notes: values.notes.trim(),
  }
}

export function ClientForm({ client, isSaving, onCancel, onSubmit }: Props) {
  const [values, setValues] = useState<FormValues>(() => toFormValues(client))
  const [errors, setErrors] = useState<FormErrors>({})

  const handleChange =
    (field: keyof FormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }))
      setErrors((current) => ({ ...current, [field]: undefined }))
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    await onSubmit(toPayload(values))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Contact information</h2>
        <div className={styles.grid}>
          <label className={styles.field}>
            <span className={styles.label}>Name</span>
            <input className={styles.input} value={values.name} onChange={handleChange('name')} />
            {errors.name && <span className={styles.errorText}>{errors.name}</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Company</span>
            <input
              className={styles.input}
              value={values.company}
              onChange={handleChange('company')}
            />
            {errors.company && <span className={styles.errorText}>{errors.company}</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input
              className={styles.input}
              type="email"
              value={values.email}
              onChange={handleChange('email')}
            />
            {errors.email && <span className={styles.errorText}>{errors.email}</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Phone</span>
            <input className={styles.input} value={values.phone} onChange={handleChange('phone')} />
            {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
          </label>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Account details</h2>
        <div className={styles.grid}>
          <label className={styles.field}>
            <span className={styles.label}>Status</span>
            <select className={styles.select} value={values.status} onChange={handleChange('status')}>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.status && <span className={styles.errorText}>{errors.status}</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Industry</span>
            <input
              className={styles.input}
              value={values.industry}
              onChange={handleChange('industry')}
            />
            {errors.industry && <span className={styles.errorText}>{errors.industry}</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Account owner</span>
            <input
              className={styles.input}
              value={values.accountOwner}
              onChange={handleChange('accountOwner')}
            />
            {errors.accountOwner && <span className={styles.errorText}>{errors.accountOwner}</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Account value</span>
            <input
              className={styles.input}
              type="number"
              min="0"
              step="100"
              value={values.value}
              onChange={handleChange('value')}
            />
            {errors.value && <span className={styles.errorText}>{errors.value}</span>}
          </label>

          <label className={[styles.field, styles.fullWidth].join(' ')}>
            <span className={styles.label}>Next follow-up</span>
            <input
              className={styles.input}
              type="datetime-local"
              value={values.nextFollowUpAt}
              onChange={handleChange('nextFollowUpAt')}
            />
          </label>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Notes</h2>
        <label className={styles.field}>
          <span className={styles.label}>Internal notes</span>
          <textarea
            className={styles.textarea}
            value={values.notes}
            onChange={handleChange('notes')}
          />
        </label>
      </section>

      <div className={styles.actions}>
        <button className={styles.secondaryButton} type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className={styles.button} type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}
