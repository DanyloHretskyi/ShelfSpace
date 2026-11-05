import { useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
interface FieldProps {
  label: string
  error?: string
  hint?: string
  id?: string
}
export function Field({
  label,
  error,
  hint,
  id,
  children,
}: FieldProps & { children: ReactNode }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      )}
      {error && (
        <span className="field-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  )
}
export function Input({
  label,
  error,
  hint,
  id: givenId,
  ...props
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const generated = useId()
  const id = givenId ?? generated
  return (
    <Field {...{ label, error, hint, id }}>
      <input
        {...props}
        id={id}
        className="control"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
      />
    </Field>
  )
}
export function Textarea({
  label,
  error,
  hint,
  id: givenId,
  ...props
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generated = useId()
  const id = givenId ?? generated
  return (
    <Field {...{ label, error, hint, id }}>
      <textarea
        {...props}
        id={id}
        className="control"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
      />
    </Field>
  )
}
export function Select({
  label,
  error,
  hint,
  id: givenId,
  children,
  ...props
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const generated = useId()
  const id = givenId ?? generated
  return (
    <Field {...{ label, error, hint, id }}>
      <select
        {...props}
        id={id}
        className="control"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
      >
        {children}
      </select>
    </Field>
  )
}
