"use client";

import { useActionState } from "react";
import { register, type RegisterState } from "./actions";

const initialState: RegisterState = {};

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, initialState);

  return (
    <form action={formAction}>
      <label htmlFor="fullName">Emri i plotë</label>
      <input id="fullName" name="fullName" type="text" required />

      <label htmlFor="email">Emaili</label>
      <input id="email" name="email" type="email" required />

      <label htmlFor="password">Fjalëkalimi</label>
      <input
        id="password"
        name="password"
        type="password"
        minLength={8}
        required
      />

      {state.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>
        Regjistrohu
      </button>
    </form>
  );
}
