"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction}>
      <label htmlFor="email">Emaili</label>
      <input id="email" name="email" type="email" required />

      <label htmlFor="password">Fjalëkalimi</label>
      <input id="password" name="password" type="password" required />

      {state.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>
        Kyçu
      </button>
    </form>
  );
}
