"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

type State = { error?: string; ok?: boolean };
type Action = (state: State, formData: FormData) => Promise<State>;

function Submit({ label, confirm }: { label: string; confirm: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
      className="text-sm text-red-600 hover:text-red-500 disabled:opacity-50"
    >
      {pending ? "กำลังลบ..." : label}
    </button>
  );
}

export function DeleteForm({
  action,
  label = "ลบ",
  confirm = "ยืนยันการลบ?",
}: {
  action: Action;
  label?: string;
  confirm?: string;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <Submit label={label} confirm={confirm} />
      {state.error ? <p className="text-xs text-red-600">{state.error}</p> : null}
    </form>
  );
}
