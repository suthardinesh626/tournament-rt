import React, { useState, useCallback } from 'react';
import { useCreateTournament } from '../../hooks/useCreateTournament';
import type { CreateTournamentPayload } from '../../mocks/types';

interface CreateTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  startTime?: string;
  maxPlayers?: string;
}

function validateForm(
  name: string,
  startTime: string,
  maxPlayers: string
): FormErrors {
  const errors: FormErrors = {};
  if (!name.trim()) errors.name = 'Tournament name is required';
  if (!startTime) {
    errors.startTime = 'Start date and time is required';
  } else if (new Date(startTime) <= new Date()) {
    errors.startTime = 'Start time must be in the future';
  }
  const mp = parseInt(maxPlayers, 10);
  if (isNaN(mp) || mp < 2 || mp > 1000) {
    errors.maxPlayers = 'Max players must be between 2 and 1000';
  }
  return errors;
}

export default function CreateTournamentModal({
  isOpen,
  onClose,
}: CreateTournamentModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [maxPlayers, setMaxPlayers] = useState('32');
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const { mutate, isPending } = useCreateTournament();

  const handleClose = useCallback(() => {
    if (isPending) return;
    setName('');
    setDescription('');
    setStartTime('');
    setMaxPlayers('32');
    setErrors({});
    setTouched({});
    onClose();
  }, [isPending, onClose]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const validationErrors = validateForm(name, startTime, maxPlayers);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        setTouched({ name: true, startTime: true, maxPlayers: true });
        return;
      }
      const payload: CreateTournamentPayload = {
        name: name.trim(),
        description: description.trim() || undefined,
        startTime,
        maxPlayers: parseInt(maxPlayers, 10),
      };
      mutate(payload, { onSuccess: handleClose });
    },
    [name, description, startTime, maxPlayers, mutate, handleClose]
  );

  const handleBlur = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => {
      const newErrs = validateForm(name, startTime, maxPlayers);
      return { ...prev, [field]: newErrs[field as keyof FormErrors] };
    });
  }, [name, startTime, maxPlayers]);

  if (!isOpen) return null;

  const isValid = Object.keys(validateForm(name, startTime, maxPlayers)).length === 0;

  // Minimum datetime (now + 1 minute)
  const minDateTime = new Date(Date.now() + 60000)
    .toISOString()
    .slice(0, 16);

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-[#27272a] rounded-2xl p-6 w-full max-w-md shadow-xl transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2
            id="modal-title"
            className="text-zinc-900 dark:text-white text-lg font-semibold tracking-tight"
          >
            New Tournament
          </h2>
          <button
            onClick={handleClose}
            className="text-zinc-400 dark:text-[#52525b] hover:text-zinc-900 dark:hover:text-white transition-colors rounded-lg p-1"
            aria-label="Close modal"
            disabled={isPending}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Name */}
          <div>
            <label
              htmlFor="tournament-name"
              className="block text-zinc-600 dark:text-[#a1a1aa] text-sm mb-1.5"
            >
              Tournament Name <span className="text-red-500">*</span>
            </label>
            <input
              id="tournament-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => handleBlur('name')}
              placeholder="e.g. Champions Invitational 2025"
              className="w-full bg-white dark:bg-[#111] border border-zinc-200 dark:border-[#3f3f46] focus:border-indigo-500 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#52525b] outline-none transition-colors"
              disabled={isPending}
            />
            {touched.name && errors.name && (
              <p className="text-red-400 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="tournament-description"
              className="block text-zinc-600 dark:text-[#a1a1aa] text-sm mb-1.5"
            >
              Description{' '}
              <span className="text-zinc-400 dark:text-[#52525b] text-xs">(optional)</span>
            </label>
            <textarea
              id="tournament-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the tournament..."
              rows={2}
              className="w-full bg-white dark:bg-[#111] border border-zinc-200 dark:border-[#3f3f46] focus:border-indigo-500 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#52525b] outline-none transition-colors resize-none"
              disabled={isPending}
            />
          </div>

          {/* Start Date & Time */}
          <div>
            <label
              htmlFor="tournament-start-time"
              className="block text-zinc-600 dark:text-[#a1a1aa] text-sm mb-1.5"
            >
              Start Date &amp; Time <span className="text-red-500">*</span>
            </label>
            <input
              id="tournament-start-time"
              type="datetime-local"
              value={startTime}
              min={minDateTime}
              onChange={(e) => setStartTime(e.target.value)}
              onBlur={() => handleBlur('startTime')}
              className="w-full bg-white dark:bg-[#111] border border-zinc-200 dark:border-[#3f3f46] focus:border-indigo-500 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white outline-none transition-colors [color-scheme:light] dark:[color-scheme:dark]"
              disabled={isPending}
            />
            {touched.startTime && errors.startTime && (
              <p className="text-red-400 text-xs mt-1">{errors.startTime}</p>
            )}
          </div>

          {/* Max Players */}
          <div>
            <label
              htmlFor="tournament-max-players"
              className="block text-zinc-600 dark:text-[#a1a1aa] text-sm mb-1.5"
            >
              Max Players <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              {[16, 32, 64, 100, 256].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMaxPlayers(String(n))}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                    maxPlayers === String(n)
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                      : 'bg-transparent border-zinc-200 dark:border-[#3f3f46] text-zinc-500 dark:text-[#a1a1aa] hover:border-zinc-400 dark:hover:border-zinc-400'
                  }`}
                  disabled={isPending}
                >
                  {n}
                </button>
              ))}
            </div>
            <input
              id="tournament-max-players"
              type="number"
              value={maxPlayers}
              min={2}
              max={1000}
              onChange={(e) => setMaxPlayers(e.target.value)}
              onBlur={() => handleBlur('maxPlayers')}
              placeholder="Custom (2–1000)"
              className="w-full mt-2 bg-white dark:bg-[#111] border border-zinc-200 dark:border-[#3f3f46] focus:border-indigo-500 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white outline-none transition-colors"
              disabled={isPending}
            />
            {touched.maxPlayers && errors.maxPlayers && (
              <p className="text-red-400 text-xs mt-1">{errors.maxPlayers}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 bg-transparent border border-zinc-200 dark:border-[#3f3f46] hover:border-zinc-400 dark:hover:border-zinc-400 text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white text-sm rounded-lg px-4 py-2 transition-all"
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || isPending}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium px-4 py-2 transition-colors flex items-center justify-center gap-2"
            >
              {isPending && (
                <svg
                  className="animate-spin w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              )}
              {isPending ? 'Creating...' : 'Create Tournament'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
