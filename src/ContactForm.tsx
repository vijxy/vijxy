import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

export type ContactFormState = {
  name: string;
  email: string;
  company: string;
  budget: string;
  whatsapp: string;
  message: string;
};

const initialState: ContactFormState = {
  name: '',
  email: '',
  company: '',
  budget: '',
  whatsapp: '',
  message: '',
};

type ContactFormProps = {
  className?: string;
};

export function ContactForm({ className = '' }: ContactFormProps) {
  const [formData, setFormData] = useState<ContactFormState>(initialState);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [notice, setNotice] = useState('');

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    setNotice('');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to send');
      }

      setStatus('success');
      setNotice('Thanks for reaching out. Vijay will reply soon.');
      setFormData(initialState);
    } catch {
      setStatus('error');
      setNotice('Unable to send right now. Please try again later.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`grid gap-5 ${className}`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" value={formData.name} onChange={handleChange} placeholder="Your name" className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 transition-colors focus:border-[#D7E2EA]/40 focus:bg-white/[0.08] sm:px-5 sm:py-4 sm:text-base" required />
        <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email address" className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 transition-colors focus:border-[#D7E2EA]/40 focus:bg-white/[0.08] sm:px-5 sm:py-4 sm:text-base" required />
        <input name="whatsapp" value={formData.whatsapp} onChange={handleChange} placeholder="WhatsApp number (with country code)" className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 transition-colors focus:border-[#D7E2EA]/40 focus:bg-white/[0.08] sm:px-5 sm:py-4 sm:text-base" required />
        <input name="company" value={formData.company} onChange={handleChange} placeholder="Brand / channel name (optional)" className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 transition-colors focus:border-[#D7E2EA]/40 focus:bg-white/[0.08] sm:px-5 sm:py-4 sm:text-base" />
        <input name="budget" value={formData.budget} onChange={handleChange} placeholder="Budget (optional)" className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 transition-colors focus:border-[#D7E2EA]/40 focus:bg-white/[0.08] sm:px-5 sm:py-4 sm:text-base" />
      </div>
      <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Tell Vijay what you need edited or designed (optional)" rows={5} className="rounded-3xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 transition-colors focus:border-[#D7E2EA]/40 focus:bg-white/[0.08] sm:px-5 sm:py-4 sm:text-base" />
      <button type="submit" disabled={status === 'sending'} className="inline-flex w-full items-center justify-center rounded-full border-2 border-[#D7E2EA] px-6 py-3 text-xs font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors duration-200 hover:bg-[#D7E2EA]/10 disabled:opacity-50 sm:w-fit">
        {status === 'sending' ? 'Sending...' : 'Send Inquiry'}
      </button>
      {notice ? <p className={`text-sm ${status === 'error' ? 'text-red-300' : 'text-[#D7E2EA]/80'}`}>{notice}</p> : null}
    </form>
  );
}
