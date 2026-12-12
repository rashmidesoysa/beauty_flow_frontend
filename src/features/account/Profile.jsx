import { useState } from "react";
import toast from "react-hot-toast";
import { customerApi } from "../../api/customer";
import { useCustomerAuth } from "../../context/CustomerAuthContext";
import { errorMessage, fieldErrors } from "../../utils/errors";
import { Field, btnPrimary, inputClass } from "../../components/ui/Kit";

export default function Profile() {
  const { user, updateUser } = useCustomerAuth();
  const c = user?.customer || {};
  const [form, setForm] = useState({ fname: c.fname || "", lname: c.lname || "", phone: c.phone || "", address: c.address || "", city: c.city || "", postal_code: c.postal_code || "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaving, setPwSaving] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setP = (k) => (e) => setPw((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const { data } = await customerApi.updateProfile(form);
      updateUser(data.user);
      toast.success("Profile updated");
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const v = {};
    if (pw.password.length < 8 || !/[A-Za-z]/.test(pw.password) || !/\d/.test(pw.password)) v.password = "Use at least 8 characters with letters and numbers.";
    if (pw.password !== pw.password_confirmation) v.password_confirmation = "Passwords do not match.";
    setPwErrors(v);
    if (Object.keys(v).length) return;
    setPwSaving(true);
    try {
      await customerApi.changePassword(pw);
      setPw({ current_password: "", password: "", password_confirmation: "" });
      toast.success("Password changed");
    } catch (err) {
      setPwErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setPwSaving(false);
    }
  };

  const resend = async () => {
    try {
      const { data } = await customerApi.resendVerification();
      toast.success(data.message);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl md:text-4xl font-semibold text-ink mb-1">Profile & security</h1><p className="text-gray-500 font-light">Keep your delivery details and password up to date.</p></div>
      {!user?.email_verified && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 text-sm flex flex-wrap items-center justify-between gap-2">
          <span>Your e-mail address ({user?.email}) is not verified yet.</span>
          <button onClick={resend} className="font-semibold underline">Resend verification e-mail</button>
        </div>
      )}
      <form onSubmit={save} className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-4" noValidate>
        <h2 className="md:col-span-2 font-display text-2xl font-semibold text-ink">Personal details</h2>
        <Field label="First name" htmlFor="fname" error={errors.fname} required><input id="fname" className={inputClass} value={form.fname} onChange={set("fname")} /></Field>
        <Field label="Last name" htmlFor="lname" error={errors.lname} required><input id="lname" className={inputClass} value={form.lname} onChange={set("lname")} /></Field>
        <Field label="Phone" htmlFor="phone" error={errors.phone} required><input id="phone" className={inputClass} value={form.phone} onChange={set("phone")} /></Field>
        <Field label="E-mail"><input className={`${inputClass} bg-gray-50`} value={user?.email || ""} disabled /></Field>
        <div className="md:col-span-2"><Field label="Address" htmlFor="address" error={errors.address}><input id="address" className={inputClass} value={form.address} onChange={set("address")} /></Field></div>
        <Field label="City" htmlFor="city" error={errors.city}><input id="city" className={inputClass} value={form.city} onChange={set("city")} /></Field>
        <Field label="Postal code" htmlFor="postal_code" error={errors.postal_code}><input id="postal_code" className={inputClass} value={form.postal_code} onChange={set("postal_code")} /></Field>
        <div className="md:col-span-2"><button className={btnPrimary} disabled={saving}>{saving ? "Saving…" : "Save changes"}</button></div>
      </form>

      <form onSubmit={changePassword} className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-4" noValidate>
        <h2 className="md:col-span-3 font-display text-2xl font-semibold text-ink">Change password</h2>
        <Field label="Current password" htmlFor="current_password" error={pwErrors.current_password}><input id="current_password" type="password" autoComplete="current-password" className={inputClass} value={pw.current_password} onChange={setP("current_password")} /></Field>
        <Field label="New password" htmlFor="new_password" error={pwErrors.password}><input id="new_password" type="password" autoComplete="new-password" className={inputClass} value={pw.password} onChange={setP("password")} /></Field>
        <Field label="Confirm new password" htmlFor="password_confirmation" error={pwErrors.password_confirmation}><input id="password_confirmation" type="password" autoComplete="new-password" className={inputClass} value={pw.password_confirmation} onChange={setP("password_confirmation")} /></Field>
        <div className="md:col-span-3"><button className={btnPrimary} disabled={pwSaving}>{pwSaving ? "Updating…" : "Update password"}</button></div>
      </form>
    </div>
  );
}
