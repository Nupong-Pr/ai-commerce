"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { createCategory, type CategoryActionState } from "@/lib/actions/category";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "กำลังเพิ่ม..." : "เพิ่มหมวดหมู่"}
    </Button>
  );
}

export function CategoryCreateForm() {
  const [state, formAction] = useActionState(createCategory, {} as CategoryActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-wrap items-start gap-3 rounded-xl border border-gray-200 bg-white p-4"
    >
      <div className="flex flex-col gap-1">
        <Input name="name" placeholder="ชื่อหมวดหมู่ใหม่" required className="w-56" />
        {state.fieldErrors?.name?.map((e) => (
          <span key={e} className="text-xs text-red-600">
            {e}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <Input name="slug" placeholder="slug (ไม่บังคับ)" className="w-56" />
        {state.fieldErrors?.slug?.map((e) => (
          <span key={e} className="text-xs text-red-600">
            {e}
          </span>
        ))}
      </div>
      <Submit />
      {state.ok ? (
        <span className="self-center text-sm text-green-600">เพิ่มแล้ว</span>
      ) : null}
    </form>
  );
}
