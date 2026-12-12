"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-navy outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-2 focus:ring-brand/20";

type TextFieldProps = {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  autoComplete?: string;
  placeholder?: string;
  errors?: string[];
  required?: boolean;
};

export function TextField({ name, label, errors, ...rest }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-navy">
        {label}
      </label>
      <input
        id={name}
        name={name}
        className={cn(inputClass, errors?.length && "border-red-400")}
        aria-invalid={errors?.length ? true : undefined}
        {...rest}
      />
      {errors?.map((message) => (
        <p key={message} className="mt-1 text-xs text-red-600">
          {message}
        </p>
      ))}
    </div>
  );
}

export function SubmitButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      {pending ? "Patientez…" : children}
    </button>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={cn(
        "rounded-xl px-4 py-3 text-sm",
        error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700",
      )}
    >
      {error ?? success}
    </p>
  );
}