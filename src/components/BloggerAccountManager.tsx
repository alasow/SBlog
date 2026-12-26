"use client";
import { useEffect, useState } from "react";

type Account = { id: string; fullname: string | null; email: string; role: string };
export default function BloggerAccountManager() {
  const [users, setUsers] = useState<Account[]>([]);
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    const response = await fetch("/api/admin/blogger-accounts", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load accounts.");
    setUsers((await response.json()).users);
  }
  useEffect(() => { void load().catch(() => setMessage("Could not load accounts.")); }, []);
  async function assign() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/blogger-accounts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: selected }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not assign role.");
      setSelected(""); setMessage("Blogger role assigned. The account may need to sign in again."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not assign role."); }
    finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-5xl px-4 pt-5 sm:px-7"><div className="rounded-lg border border-[#dbe3ef] bg-white p-5"><h2 className="font-semibold text-[#172033]">Assign blogger access</h2><p className="mt-1 text-sm text-[#60718b]">Promote a verified student account without granting teaching privileges.</p><div className="mt-3 flex flex-wrap gap-2"><select aria-label="Account to promote" value={selected} onChange={(e) => setSelected(e.target.value)} className="min-w-0 flex-1 rounded-md border border-[#cbd7e7] bg-white px-3 py-2 text-sm"><option value="">Select an account</option>{users.filter((u) => u.role === "student").map((u) => <option key={u.id} value={u.id}>{u.fullname || u.email} ({u.email})</option>)}</select><button disabled={!selected || busy} onClick={() => void assign()} className="rounded-md bg-[#373dbb] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Assign blogger</button></div>{message && <p role="status" className="mt-2 text-sm text-[#53627a]">{message}</p>}</div></section>;
}
