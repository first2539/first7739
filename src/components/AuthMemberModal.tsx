import {
  CheckCircle2,
  LogOut,
  MailCheck,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MemberProfile } from '../types/store';
import {
  hashPassword,
  maskThaiNationalId,
  validateThaiNationalId,
} from '../utils/storage';

interface AuthMemberModalProps {
  open: boolean;
  onClose: () => void;
  members: MemberProfile[];
  currentMember: MemberProfile | null;
  onRegister: (member: MemberProfile) => void;
  onLogin: (member: MemberProfile) => void;
  onUpdateMember: (member: MemberProfile) => void;
  onLogout: () => void;
}

type AuthTab = 'login' | 'register';
type MemberTab = 'profile' | 'verify';

export function AuthMemberModal({
  open,
  onClose,
  members,
  currentMember,
  onRegister,
  onLogin,
  onUpdateMember,
  onLogout,
}: AuthMemberModalProps) {
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [memberTab, setMemberTab] = useState<MemberTab>('profile');

  // Auth form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  // Profile edit states
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editZip, setEditZip] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  // Identity verification states
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [nationalIdInput, setNationalIdInput] = useState('');
  const [idError, setIdError] = useState('');

  useEffect(() => {
    if (!open) return;
    setAuthError('');
    setProfileSaved(false);
    setOtpError('');
    setIdError('');
    if (currentMember) {
      setEditName(currentMember.fullName);
      setEditPhone(currentMember.phone);
      setEditAddress(currentMember.address);
      setEditZip(currentMember.postalCode);
    }
  }, [open, currentMember]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const trimmedEmail = email.trim().toLowerCase();
    if (!fullName.trim() || !trimmedEmail || !password) {
      setAuthError('กรุณากรอกชื่อ อีเมล และรหัสผ่านให้ครบถ้วน');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError('รูปแบบอีเมลไม่ถูกต้อง');
      return;
    }
    if (password.length < 6) {
      setAuthError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (members.some((m) => m.email === trimmedEmail)) {
      setAuthError('อีเมลนี้ถูกสมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบ');
      return;
    }

    setBusy(true);
    try {
      const passwordHash = await hashPassword(password);
      const newMember: MemberProfile = {
        id: `mem_${Date.now()}`,
        memberCode: `VM-${String(Math.floor(100000 + Math.random() * 900000))}`,
        fullName: fullName.trim(),
        email: trimmedEmail,
        phone: phone.trim(),
        address: '',
        postalCode: '',
        passwordHash,
        createdAt: new Date().toISOString(),
        emailVerified: false,
        identityVerified: false,
      };
      onRegister(newMember);
      setPassword('');
      setMemberTab('verify');
    } finally {
      setBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setAuthError('กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }
    setBusy(true);
    try {
      const passwordHash = await hashPassword(password);
      const found = members.find(
        (m) => m.email === trimmedEmail && m.passwordHash === passwordHash,
      );
      if (!found) {
        setAuthError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
        return;
      }
      onLogin(found);
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMember) return;
    onUpdateMember({
      ...currentMember,
      fullName: editName.trim() || currentMember.fullName,
      phone: editPhone.trim(),
      address: editAddress.trim(),
      postalCode: editZip.replace(/\D/g, '').slice(0, 5),
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 1800);
  };

  const handleSendOtp = () => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpInput('');
    setOtpError('');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMember || !generatedOtp) return;
    if (otpInput.trim() !== generatedOtp) {
      setOtpError('รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }
    onUpdateMember({
      ...currentMember,
      emailVerified: true,
    });
    setGeneratedOtp(null);
    setOtpInput('');
    setOtpError('');
  };

  const handleVerifyNationalId = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMember) return;
    const digits = nationalIdInput.replace(/\D/g, '');
    if (digits.length !== 13) {
      setIdError('เลขประจำตัวประชาชนต้องมี 13 หลัก');
      return;
    }
    if (!validateThaiNationalId(digits)) {
      setIdError('เลขประจำตัวประชาชนไม่ผ่านการตรวจสอบหลักเช็ก (Checksum)');
      return;
    }
    onUpdateMember({
      ...currentMember,
      identityVerified: true,
      maskedNationalId: maskThaiNationalId(digits),
      verifiedAt: new Date().toISOString(),
    });
    setNationalIdInput('');
    setIdError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="ระบบสมาชิกและการยืนยันตัวตน"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-[var(--border-subtle)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างสมาชิก"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!currentMember ? (
          <div className="p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[var(--ink)]">
              บัญชีสมาชิก Volta
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              สมัครและยืนยันตัวตนเพื่อรับสิทธิ์ส่งฟรี ขยายประกัน 2 ปี และบันทึกประวัติการสั่งซื้อในเบราว์เซอร์นี้
            </p>

            {/* Segmented tabs */}
            <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--surface-muted)]">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError('');
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-white text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                สมัครสมาชิกใหม่
              </button>
            </div>

            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label htmlFor="login-email" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    อีเมล
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    รหัสผ่าน
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                  />
                </div>
                {authError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full h-11 text-sm font-medium text-white rounded-lg cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: 'var(--festival-accent)' }}
                >
                  {busy ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label htmlFor="reg-name" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    ชื่อ-นามสกุล
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="เช่น นภัสสร วงศ์วัฒนา"
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    อีเมล
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-phone" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    เบอร์โทรศัพท์ (ไม่บังคับ)
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081-234-5678"
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="reg-password" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    ตั้งรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                  />
                </div>
                {authError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full h-11 text-sm font-medium text-white rounded-lg cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: 'var(--festival-accent)' }}
                >
                  {busy ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิก'}
                </button>
              </form>
            )}

            <p className="mt-4 text-[11px] text-[var(--ink-muted)] text-center">
              ข้อมูลสมาชิกและการยืนยันตัวตนจัดเก็บไว้ภายในเบราว์เซอร์ของคุณเท่านั้น
            </p>
          </div>
        ) : (
          <div className="p-6 sm:p-8">
            <div className="flex items-start gap-3 pr-8">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0"
                style={{ backgroundColor: 'var(--festival-accent)' }}
              >
                {currentMember.fullName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-[var(--ink)] truncate">
                  {currentMember.fullName}
                </h2>
                <div className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5 flex-wrap mt-0.5">
                  <span className="font-mono-tabular">{currentMember.memberCode}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      currentMember.identityVerified
                        ? 'text-emerald-700 font-medium'
                        : 'text-amber-700 font-medium'
                    }
                  >
                    {currentMember.identityVerified ? 'ยืนยันตัวตนแล้ว' : 'ยังไม่ยืนยันตัวตน'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--surface-muted)]">
              <button
                type="button"
                onClick={() => setMemberTab('profile')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  memberTab === 'profile'
                    ? 'bg-white text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                ข้อมูลส่วนตัว
              </button>
              <button
                type="button"
                onClick={() => setMemberTab('verify')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  memberTab === 'verify'
                    ? 'bg-white text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                ยืนยันตัวตน (KYC)
              </button>
            </div>

            {memberTab === 'profile' ? (
              <form onSubmit={handleSaveProfile} className="mt-5 space-y-3.5">
                <div>
                  <label className="block text-xs text-[var(--ink-secondary)] mb-1">
                    อีเมล
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={currentMember.email}
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg bg-[var(--surface-muted)] text-[var(--ink-secondary)]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pf-name" className="block text-xs text-[var(--ink-secondary)] mb-1">
                      ชื่อ-นามสกุล
                    </label>
                    <input
                      id="pf-name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pf-phone" className="block text-xs text-[var(--ink-secondary)] mb-1">
                      เบอร์โทรศัพท์
                    </label>
                    <input
                      id="pf-phone"
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="pf-address" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    ที่อยู่จัดส่งเริ่มต้น
                  </label>
                  <textarea
                    id="pf-address"
                    rows={2}
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    placeholder="บันทึกไว้เพื่อกรอกอัตโนมัติในขั้นตอนสั่งซื้อ"
                    className="w-full px-3 py-2 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] resize-none"
                  />
                </div>
                <div>
                  <label htmlFor="pf-zip" className="block text-xs text-[var(--ink-secondary)] mb-1">
                    รหัสไปรษณีย์
                  </label>
                  <input
                    id="pf-zip"
                    type="text"
                    maxLength={5}
                    value={editZip}
                    onChange={(e) => setEditZip(e.target.value.replace(/\D/g, ''))}
                    className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] font-mono-tabular"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2.5">
                  <button
                    type="submit"
                    className="flex-1 h-10 text-sm font-medium text-white rounded-lg cursor-pointer"
                    style={{ backgroundColor: 'var(--festival-accent)' }}
                  >
                    {profileSaved ? 'บันทึกข้อมูลเรียบร้อย' : 'บันทึกข้อมูล'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="h-10 px-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    ออกจากระบบ
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-5 space-y-4">
                {/* Step 1: Email OTP Verification */}
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--canvas)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <MailCheck
                        className="w-5 h-5 mt-0.5 shrink-0"
                        style={{
                          color: currentMember.emailVerified ? '#15803d' : 'var(--festival-accent)',
                        }}
                      />
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--ink)]">
                          1. ยืนยันอีเมลด้วยรหัส OTP
                        </h3>
                        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                          {currentMember.email}
                        </p>
                      </div>
                    </div>
                    {currentMember.emailVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        ยืนยันแล้ว
                      </span>
                    )}
                  </div>

                  {!currentMember.emailVerified && (
                    <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                      {!generatedOtp ? (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          className="h-9 px-4 text-xs font-medium text-white rounded-lg cursor-pointer"
                          style={{ backgroundColor: 'var(--festival-accent)' }}
                        >
                          ขอรหัสยืนยัน OTP 6 หลัก
                        </button>
                      ) : (
                        <>
                          <div className="p-2.5 rounded-lg bg-[var(--festival-accent-soft)] text-xs text-[var(--ink)] flex items-center justify-between">
                            <span>รหัส OTP จำลองสำหรับทดสอบ:</span>
                            <span className="font-mono-tabular font-semibold tracking-wider text-sm">
                              {generatedOtp}
                            </span>
                          </div>
                          <form onSubmit={handleVerifyOtp} className="flex gap-2">
                            <input
                              type="text"
                              maxLength={6}
                              value={otpInput}
                              onChange={(e) => {
                                setOtpInput(e.target.value.replace(/\D/g, ''));
                                setOtpError('');
                              }}
                              placeholder="กรอกรหัส 6 หลัก"
                              className="flex-1 h-9 px-3 text-sm border border-[var(--border-subtle)] rounded-lg bg-white font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                            />
                            <button
                              type="submit"
                              className="h-9 px-4 text-xs font-medium text-white rounded-lg cursor-pointer"
                              style={{ backgroundColor: 'var(--festival-accent)' }}
                            >
                              ยืนยัน
                            </button>
                          </form>
                          {otpError && (
                            <p className="text-xs text-red-600">{otpError}</p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Step 2: Identity Verification (Thai National ID Checksum) */}
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--canvas)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <UserCheck
                        className="w-5 h-5 mt-0.5 shrink-0"
                        style={{
                          color: currentMember.identityVerified ? '#15803d' : 'var(--festival-accent)',
                        }}
                      />
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--ink)]">
                          2. ยืนยันตัวตนสมาชิก (บัตรประชาชนไทย)
                        </h3>
                        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                          ตรวจสอบความถูกต้องตามสูตรเลข 13 หลัก และจัดเก็บแบบปิดบังเลข
                        </p>
                      </div>
                    </div>
                    {currentMember.identityVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        ผ่านการยืนยัน
                      </span>
                    )}
                  </div>

                  {currentMember.identityVerified ? (
                    <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)] flex items-center justify-between">
                      <span>เลขประจำตัวที่บันทึก:</span>
                      <span className="font-mono-tabular text-[var(--ink)]">
                        {currentMember.maskedNationalId}
                      </span>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleVerifyNationalId}
                      className="mt-3 pt-3 border-t border-[var(--border-subtle)] space-y-2.5"
                    >
                      <input
                        type="text"
                        maxLength={13}
                        value={nationalIdInput}
                        onChange={(e) => {
                          setNationalIdInput(e.target.value.replace(/\D/g, ''));
                          setIdError('');
                        }}
                        placeholder="กรอกเลขประจำตัวประชาชน 13 หลัก (ไม่เว้นวรรค)"
                        className="w-full h-9 px-3 text-sm border border-[var(--border-subtle)] rounded-lg bg-white font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          ตัวอย่างสำหรับทดสอบ: 1100700000007
                        </span>
                        <button
                          type="submit"
                          className="h-9 px-4 text-xs font-medium text-white rounded-lg cursor-pointer whitespace-nowrap"
                          style={{ backgroundColor: 'var(--festival-accent)' }}
                        >
                          ตรวจสอบและยืนยัน
                        </button>
                      </div>
                      {idError && <p className="text-xs text-red-600">{idError}</p>}
                    </form>
                  )}
                </div>

                {/* Unlocked benefits */}
                <div className="p-3.5 rounded-xl bg-[var(--festival-accent-soft)] flex items-start gap-2.5 text-xs text-[var(--ink)]">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--festival-accent)' }} />
                  <div>
                    <strong>สิทธิพิเศษหลังยืนยันตัวตน:</strong> รับสิทธิ์ส่งฟรีไม่มีขั้นต่ำ
                    และสิทธิ์รับประกันสินค้าเพิ่มเติมพร้อมบริการสลักชื่อฟรีในช่วงเทศกาล
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
