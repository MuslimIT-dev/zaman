'use client';

import { useActionState } from 'react';
import { registerAction, type AuthActionResult } from '@/app/actions/auth';

export function RegisterForm({ returnTo }: { returnTo: string }) {
  const [state, formAction, pending] = useActionState<
    AuthActionResult | null,
    FormData
  >(registerAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="returnTo" value={returnTo} />

      <div>
        <label htmlFor="name" className="block text-sm font-medium">Имя</label>
        <input
          id="name" name="name" type="text" required
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium">Email</label>
        <input
          id="email" name="email" type="email" required autoComplete="email"
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">Пароль</label>
        <input
          id="password" name="password" type="password" required
          autoComplete="new-password" minLength={8}
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </div>

      <fieldset>
        <legend className="mb-2 block text-sm font-medium">Кто вы?</legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="cursor-pointer rounded-lg border p-3">
            <input type="radio" name="role" value="client" defaultChecked />
            <span className="ml-2">Клиент</span>
          </label>
          <label className="cursor-pointer rounded-lg border p-3">
            <input type="radio" name="role" value="master" />
            <span className="ml-2">Мастер</span>
          </label>
        </div>
      </fieldset>

      {state && 'error' in state && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
      >
        {pending ? 'Создаём…' : 'Зарегистрироваться'}
      </button>
    </form>
  );
}