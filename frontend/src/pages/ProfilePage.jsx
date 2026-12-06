import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  User, Mail, KeyRound, CheckCircle2, Loader2, Save, ShieldCheck, Camera, X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial:{opacity:0,y:14}, animate:{opacity:1,y:0}, transition:{duration:0.35, delay:d} });

export default function ProfilePage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { user } = useAuth();
  const fileRef = useRef(null);

  const [profile, setProfile] = useState({ nameEn:"", nameAm:"" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const [photo, setPhoto] = useState(null);        // preview URL
  const [uploading, setUploading]   = useState(false);
  const [photoMsg, setPhotoMsg]     = useState("");
  const [photoErr, setPhotoErr]     = useState("");

  const [pwd, setPwd] = useState({ currentPassword:"", newPassword:"", confirm:"" });
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");

  const [avatarUrl, setAvatarUrl] = useState(null); // live avatar

  useEffect(() => {
    if (user) {
      setProfile({ nameEn:user.nameEn||"", nameAm:user.nameAm||"" });
      if (user.avatarUrl) setAvatarUrl(user.avatarUrl);
    }
  }, [user]);

  // Refresh the cached user in localStorage (keeps navbar in sync after reload)
  const refreshSession = async () => {
    const { data } = await authApi.me();
    localStorage.setItem("eta-user", JSON.stringify(data));
  };

  const pickPhoto = () => fileRef.current?.click();

  const onPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoErr(""); setPhotoMsg("");
    if (!["image/png","image/jpeg","image/webp","image/gif"].includes(file.type)) {
      setPhotoErr(am?"PNG፣ JPG፣ WebP ወይም GIF ብቻ":"Only PNG, JPG, WebP or GIF allowed");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoErr(am?"መጠን 2MB በታች መሆን አለበት":"File must be under 2 MB");
      return;
    }
    setPhoto(URL.createObjectURL(file));
    uploadPhoto(file);
  };

  const uploadPhoto = async (file) => {
    setUploading(true);
    try {
      const { data } = await authApi.uploadAvatar(file);
      setAvatarUrl(data.avatarUrl);
      setPhotoMsg(am?"ፎቶዎ ተስተካክሏል":"Profile photo updated");
      await refreshSession();
    } catch (err) {
      setPhotoErr(err.response?.data?.error || "Upload failed");
      setPhoto(null);
    } finally { setUploading(false); }
  };

  const removePhoto = async () => {
    setAvatarUrl(null); setPhoto(null);
    await authApi.updateProfile({ avatarUrl: null }).catch(() => {});
    await refreshSession();
    setPhotoMsg(am?"ፎቶ ተሰርዟል":"Photo removed");
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true); setProfileMsg("");
    try {
      await authApi.updateProfile(profile);
      await refreshSession();
      setProfileMsg(am?"መገለጫዎ ተቀይሯል":"Profile updated successfully");
    } catch (err) {
      setProfileMsg(err.response?.data?.error || "Update failed");
    } finally { setSavingProfile(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirm) {
      setPwdErr(am?"አዲሱ የመግቢያ ቃሎች አይመሳሰሉም":"New passwords do not match");
      return;
    }
    setPwdErr(""); setPwdMsg(""); setSavingPwd(true);
    try {
      await authApi.changePassword(pwd.currentPassword, pwd.newPassword);
      setPwdMsg(am?"የመግቢያ ቃልዎ ተቀይሯል":"Password changed successfully");
      setPwd({ currentPassword:"", newPassword:"", confirm:"" });
    } catch (err) {
      setPwdErr(err.response?.data?.error || "Failed to change password");
    } finally { setSavingPwd(false); }
  };

  if (!user) return null;

  const initials = (user.nameEn||"U")[0];
  const roleColor = user.role === "SUPER_ADMIN" ? "#DC2626" : user.role === "ADMIN" ? "#0F2A4A" : "#0D9488";
  const shownAvatar = photo || avatarUrl;

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hidden file input */}
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden" onChange={onPhotoChange} />

      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor:"#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background:"radial-gradient(ellipse at 20% 60%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor:"#0D9488" }} />
        <div className="relative mx-auto max-w-screen-lg flex items-center gap-5">
          <motion.div {...fade(0)} className="relative group">
            {/* Avatar / photo */}
            <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-xl flex items-center justify-center"
              style={{ backgroundColor:roleColor, border:"2px solid rgba(255,255,255,0.25)" }}>
              {shownAvatar ? (
                <img src={shownAvatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-black">{initials}</span>
              )}
            </div>
            {/* Upload button overlay */}
            <button onClick={pickPhoto}
              disabled={uploading}
              className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-110 disabled:opacity-60"
              style={{ backgroundColor:"#0D9488", border:"2px solid #0F2A4A" }}
              title={am?"ፎቶ አስገባ":"Upload photo"}>
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
            </button>
          </motion.div>
          <motion.div {...fade(0.08)}>
            <h1 className={`text-2xl md:text-3xl font-bold ${am?"font-ethiopic":""}`}>{user.nameEn}</h1>
            <p className="font-ethiopic text-sm" style={{ color:"#5EEAD4" }}>{user.nameAm}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full text-white" style={{ backgroundColor:roleColor }}>
                {user.role}
              </span>
              <span className="text-xs flex items-center gap-1" style={{ color:"rgba(255,255,255,0.5)" }}>
                <Mail className="h-3 w-3" />{user.email}
              </span>
            </div>
            {(photoMsg || photoErr) && (
              <p className={cn("text-xs mt-2", photoErr ? "text-red-300" : "text-emerald-300")}>
                {photoErr || photoMsg}
              </p>
            )}
          </motion.div>
          {shownAvatar && (
            <button onClick={removePhoto}
              className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              style={{ backgroundColor:"rgba(220,38,38,0.2)", color:"#fca5a5", border:"1px solid rgba(220,38,38,0.3)" }}>
              <X className="h-3 w-3" />
              {am?"ፎቶ አስወግድ":"Remove"}
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-screen-lg px-6 py-10 grid lg:grid-cols-3 gap-6">

        {/* ── Profile photo card ── */}
        <motion.div {...fade(0.05)} className="bg-white rounded-2xl p-6 shadow-sm flex flex-col items-center"
          style={{ border:"1px solid #e2e8f0" }}>
          <h2 className={`text-sm font-bold mb-4 self-start ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
            {am?"የመገለጫ ፎቶ":"Profile Photo"}
          </h2>
          <div className="relative">
            <div className="w-28 h-28 rounded-full overflow-hidden shadow-lg flex items-center justify-center mb-4"
              style={{ backgroundColor:"#f1f5f9", border:"3px solid #0D9488" }}>
              {shownAvatar ? (
                <img src={shownAvatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-black" style={{ color:"#94a3b8" }}>{initials}</span>
              )}
            </div>
            {uploading && (
              <div className="absolute inset-0 rounded-full flex items-center justify-center" style={{ backgroundColor:"rgba(15,42,74,0.5)" }}>
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              </div>
            )}
          </div>
          <button onClick={pickPhoto} disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02] disabled:opacity-60"
            style={{ backgroundColor:"#0D9488" }}>
            <Camera className="h-4 w-4" />
            {am?"ፎቶ ምረጥ / አስገባ":"Choose / Upload Photo"}
          </button>
          <p className="text-[10px] text-gray-400 mt-3 text-center">
            {am?"PNG፣ JPG፣ WebP ወይም GIF — ከ2MB በታች":"PNG, JPG, WebP or GIF — max 2 MB"}
          </p>
        </motion.div>

        {/* ── Update profile ── */}
        <motion.div {...fade(0.1)} className="bg-white rounded-2xl p-6 shadow-sm" style={{ border:"1px solid #e2e8f0" }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor:"rgba(13,148,136,0.1)" }}>
              <User className="h-4 w-4" style={{ color:"#0D9488" }} />
            </div>
            <h2 className={`text-base font-bold ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
              {am?"መገለጫ ያዘምን":"Update Profile"}
            </h2>
          </div>
          <form onSubmit={saveProfile} className="space-y-3.5">
            {[
              { key:"nameEn", labelEn:"Name (English)", labelAm:"ስም (እንግሊዝኛ)" },
              { key:"nameAm", labelEn:"Name (Amharic)",  labelAm:"ስም (አማርኛ)" },
            ].map(({ key, labelEn, labelAm }) => (
              <div key={key}>
                <label className={`block text-[11px] font-semibold mb-1 ${am?"font-ethiopic":""}`} style={{ color:"#374151" }}>
                  {am?labelAm:labelEn}
                </label>
                <input
                  value={profile[key] || ""}
                  onChange={e => setProfile({ ...profile, [key]:e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488] ${am?"font-ethiopic":""}`} />
              </div>
            ))}
            {profileMsg && (
              <p className={cn("text-xs px-3 py-2 rounded-lg",
                profileMsg.includes("uccess")||profileMsg.includes("ተቀይሯል")
                  ? "text-emerald-700 bg-emerald-50" : "text-red-600 bg-red-50")}>
                {profileMsg}
              </p>
            )}
            <button type="submit" disabled={savingProfile}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
              style={{ backgroundColor:"#0D9488" }}>
              {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {am?"አስቀምጥ":"Save Profile"}
            </button>
          </form>
        </motion.div>

        {/* ── Change password ── */}
        <motion.div {...fade(0.15)} className="bg-white rounded-2xl p-6 shadow-sm" style={{ border:"1px solid #e2e8f0" }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor:"rgba(217,119,6,0.1)" }}>
              <KeyRound className="h-4 w-4" style={{ color:"#D97706" }} />
            </div>
            <h2 className={`text-base font-bold ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
              {am?"የመግቢያ ቃል ይቀይሩ":"Change Password"}
            </h2>
          </div>
          <form onSubmit={changePassword} className="space-y-3.5">
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${am?"font-ethiopic":""}`} style={{ color:"#374151" }}>
                {am?"የአሁኑ የመግቢያ ቃል":"Current Password"}
              </label>
              <input type="password" required
                value={pwd.currentPassword}
                onChange={e => setPwd({ ...pwd, currentPassword:e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706]" />
            </div>
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${am?"font-ethiopic":""}`} style={{ color:"#374151" }}>
                {am?"አዲስ የመግቢያ ቃል":"New Password (min 6)"}
              </label>
              <input type="password" required minLength={6}
                value={pwd.newPassword}
                onChange={e => setPwd({ ...pwd, newPassword:e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706]" />
            </div>
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${am?"font-ethiopic":""}`} style={{ color:"#374151" }}>
                {am?"ድጋሚ":"Confirm New Password"}
              </label>
              <input type="password" required minLength={6}
                value={pwd.confirm}
                onChange={e => setPwd({ ...pwd, confirm:e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706]" />
            </div>
            {pwdErr && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{pwdErr}</p>}
            {pwdMsg && <p className="text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" />{pwdMsg}</p>}
            <button type="submit" disabled={savingPwd}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
              style={{ backgroundColor:"#D97706" }}>
              {savingPwd ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {am?"ቀይር":"Change Password"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
