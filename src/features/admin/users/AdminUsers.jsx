import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPlus } from "react-icons/fa";
import { adminUserApi } from "../../../api/admin";
import { formatDate } from "../../../utils/format";
import { errorMessage, fieldErrors } from "../../../utils/errors";
import { Field, Modal, PageHeader, Spinner, btnPrimary, btnSecondary, inputClass } from "../../../components/ui/Kit";

const empty = { name: "", email: "", password: "", password_confirmation: "" };

export default function AdminUsers() {
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    adminUserApi.list().then(({ data }) => setRows(data.data)).catch((e) => toast.error(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!form.name.trim()) v.name = "Name is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) v.email = "Enter a valid e-mail.";
    if (form.password.length < 8) v.password = "At least 8 characters.";
    if (form.password !== form.password_confirmation) v.password_confirmation = "Passwords do not match.";
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      await adminUserApi.create(form);
      toast.success("Administrator created");
      setOpen(false);
      setForm(empty);
      load();
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Administrators" subtitle="Admin accounts can only be created by an existing administrator." actions={<button className={btnPrimary} onClick={() => setOpen(true)}><FaPlus /> New administrator</button>} />
      {!rows ? <Spinner /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600"><tr><th className="p-3">Name</th><th className="p-3">E-mail</th><th className="p-3">Created</th></tr></thead>
            <tbody>{rows.map((u) => <tr key={u.id} className="border-t"><td className="p-3 font-medium">{u.name}</td><td className="p-3">{u.email}</td><td className="p-3">{formatDate(u.created_at)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <Modal open={open} title="New administrator" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-3" noValidate>
          <Field label="Full name" htmlFor="a-name" error={errors.name} required><input id="a-name" className={inputClass} value={form.name} onChange={set("name")} /></Field>
          <Field label="E-mail" htmlFor="a-email" error={errors.email} required><input id="a-email" type="email" className={inputClass} value={form.email} onChange={set("email")} /></Field>
          <Field label="Password" htmlFor="a-pw" error={errors.password} required><input id="a-pw" type="password" autoComplete="new-password" className={inputClass} value={form.password} onChange={set("password")} /></Field>
          <Field label="Confirm password" htmlFor="a-pw2" error={errors.password_confirmation} required><input id="a-pw2" type="password" autoComplete="new-password" className={inputClass} value={form.password_confirmation} onChange={set("password_confirmation")} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnSecondary} onClick={() => setOpen(false)}>Cancel</button>
            <button className={btnPrimary} disabled={saving}>{saving ? "Creating…" : "Create"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
