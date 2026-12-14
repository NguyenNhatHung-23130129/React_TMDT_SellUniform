import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { API_URL } from '../../config/api';
import './Profile.css';

type SessionUser = Record<string, unknown> & {
  id: string;
  fullName: string;
  email: string;
  phone: string;
};

type ProfileFields = {
  fullName: string;
  email: string;
  phone: string;
};

function readSessionUser(): SessionUser | null {
  try {
    const stored = localStorage.getItem('user');
    if (!stored) return null;

    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== 'object') return null;

    const record = parsed as Record<string, unknown>;
    if (record.id == null || !String(record.id).trim()) return null;

    return {
      ...record,
      id: String(record.id),
      fullName: typeof record.fullName === 'string' ? record.fullName : '',
      email: typeof record.email === 'string' ? record.email : '',
      phone: typeof record.phone === 'string' ? record.phone : '',
    };
  } catch {
    return null;
  }
}

function toProfileFields(user: Pick<SessionUser, 'fullName' | 'email' | 'phone'>): ProfileFields {
  return { fullName: user.fullName, email: user.email, phone: user.phone };
}

function Profile({ userId }: { userId: string }) {
  const [sessionUser, setSessionUser] = useState(readSessionUser);
  const [fields, setFields] = useState<ProfileFields>(() =>
    sessionUser ? toProfileFields(sessionUser) : { fullName: '', email: '', phone: '' },
  );
  const [savedFields, setSavedFields] = useState(fields);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [passwordFields, setPasswordFields] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
  const [passwordSuccessMessage, setPasswordSuccessMessage] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const currentUserId = sessionUser?.id ?? userId;
  const hasChanges =
    fields.fullName !== savedFields.fullName ||
    fields.email !== savedFields.email ||
    fields.phone !== savedFields.phone;

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(userId)}`);
        if (!response.ok) throw new Error('Không thể tải thông tin tài khoản.');

        const record = (await response.json()) as Record<string, unknown>;
        if (!active) return;

        const loadedFields: ProfileFields = {
          fullName: typeof record.fullName === 'string' ? record.fullName : '',
          email: typeof record.email === 'string' ? record.email : '',
          phone: typeof record.phone === 'string' ? record.phone : '',
        };
        setFields(loadedFields);
        setSavedFields(loadedFields);
        setSessionUser((current) => (current ? { ...current, ...loadedFields } : current));
      } catch {
        if (active) {
          setErrorMessage('Không thể tải hồ sơ từ máy chủ. Bạn có thể thử tải lại trang.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!isPasswordDialogOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isChangingPassword) {
        setIsPasswordDialogOpen(false);
        setPasswordErrorMessage('');
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isChangingPassword, isPasswordDialogOpen]);

  if (!sessionUser?.id) return <Navigate to="/auth/login" replace />;

  const initials = fields.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('vi') || 'KH';

  const handleFieldChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.currentTarget;
    setFields((current) => ({ ...current, [name]: value }));
    setErrorMessage('');
    setSuccessMessage('');
  };

  const closePasswordDialog = () => {
    if (isChangingPassword) return;
    setIsPasswordDialogOpen(false);
    setPasswordFields({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    setPasswordErrorMessage('');
  };

  const handlePasswordFieldChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.currentTarget;
    setPasswordFields((current) => ({ ...current, [name]: value }));
    setPasswordErrorMessage('');
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    if (passwordFields.newPassword.length < 8) {
      setPasswordErrorMessage('Mật khẩu mới phải có tối thiểu 8 ký tự.');
      return;
    }

    if (passwordFields.newPassword !== passwordFields.confirmNewPassword) {
      setPasswordErrorMessage('Mật khẩu xác nhận không khớp.');
      return;
    }

    setIsChangingPassword(true);
    setPasswordErrorMessage('');

    try {
      const accountResponse = await fetch(
        `${API_URL}/users/${encodeURIComponent(currentUserId)}`,
      );
      if (!accountResponse.ok) throw new Error('Không thể kiểm tra tài khoản.');

      const account = (await accountResponse.json()) as Record<string, unknown>;
      if (account.password !== passwordFields.currentPassword) {
        setPasswordErrorMessage('Mật khẩu cũ không chính xác.');
        return;
      }

      const response = await fetch(`${API_URL}/users/${encodeURIComponent(currentUserId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordFields.newPassword }),
      });
      if (!response.ok) throw new Error('Không thể cập nhật mật khẩu.');

      setPasswordFields({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setPasswordErrorMessage('');
      setPasswordSuccessMessage('Đổi mật khẩu thành công.');
      setIsPasswordDialogOpen(false);
    } catch {
      setPasswordErrorMessage('Không thể đổi mật khẩu. Vui lòng kiểm tra kết nối và thử lại.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    const updatedFields = {
      fullName: fields.fullName.trim(),
      email: fields.email.trim(),
      phone: fields.phone.trim(),
    };
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const emailResponse = await fetch(
        `${API_URL}/users?email=${encodeURIComponent(updatedFields.email)}`,
      );
      if (!emailResponse.ok) throw new Error('Không thể kiểm tra email.');

      const emailMatches: Array<{ id?: string | number; email?: string }> =
        await emailResponse.json();
      const duplicateEmail = emailMatches.some(
        (user) =>
          String(user.id) !== currentUserId &&
          user.email?.trim().toLocaleLowerCase('vi') ===
            updatedFields.email.toLocaleLowerCase('vi'),
      );

      if (duplicateEmail) {
        setErrorMessage('Email này đã được sử dụng bởi một tài khoản khác.');
        return;
      }

      const response = await fetch(`${API_URL}/users/${encodeURIComponent(currentUserId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      });
      if (!response.ok) throw new Error('Không thể lưu thông tin tài khoản.');

      const updatedSession = { ...sessionUser, ...updatedFields };
      localStorage.setItem('user', JSON.stringify(updatedSession));
      setSessionUser(updatedSession);
      setFields(updatedFields);
      setSavedFields(updatedFields);
      window.dispatchEvent(new Event('userUpdated'));
      setSuccessMessage('Thông tin tài khoản đã được cập nhật.');
    } catch {
      setErrorMessage('Không thể lưu thông tin. Vui lòng kiểm tra kết nối và thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <div className="profile-page-inner">
        <header className="profile-page-heading">
          <div>
            <span className="profile-eyebrow">TÀI KHOẢN CỦA BẠN</span>
            <h1>Thông tin người dùng</h1>
          </div>
        </header>

        <div className="profile-content">
          <aside className="profile-summary-card">
            <div className="profile-avatar" aria-hidden="true">{initials}</div>
            <h2>{fields.fullName || 'Khách hàng'}</h2>
            <p>{fields.email || 'Chưa có email'}</p>
            <div className="profile-summary-divider" />
            <Link to="/orders">Lịch sử đơn hàng <span aria-hidden="true">→</span></Link>
            <Link to="/checkout">Thông tin nhận hàng <span aria-hidden="true">→</span></Link>
          </aside>

          <section className="profile-form-card" aria-labelledby="profile-form-title">
            <div className="profile-form-heading">
              <div>
                <h2 id="profile-form-title">Thông tin cá nhân</h2>
                <p>Thông tin này được dùng làm người nhận mặc định khi thanh toán.</p>
              </div>
              <span className="profile-form-icon" aria-hidden="true">
                <i className="fa-regular fa-id-card" />
              </span>
            </div>

            {errorMessage && <p className="profile-message profile-error" role="alert">{errorMessage}</p>}
            {successMessage && <p className="profile-message profile-success" role="status">{successMessage}</p>}
            {passwordSuccessMessage && (
              <p className="profile-message profile-success" role="status">
                {passwordSuccessMessage}
              </p>
            )}

            <form className="profile-form" onSubmit={handleSubmit}>
              <fieldset disabled={isLoading || isSaving}>
                <div className="profile-fields">
                  <div className="profile-field profile-field-wide">
                    <label htmlFor="profile-full-name">Họ và tên <span>*</span></label>
                    <input
                      id="profile-full-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={fields.fullName}
                      onChange={handleFieldChange}
                      maxLength={120}
                      required
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="profile-phone">Số điện thoại <span>*</span></label>
                    <input
                      id="profile-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={fields.phone}
                      onChange={handleFieldChange}
                      maxLength={20}
                      required
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="profile-email">Email <span>*</span></label>
                    <input
                      id="profile-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={fields.email}
                      onChange={handleFieldChange}
                      maxLength={254}
                      required
                    />
                  </div>
                </div>
              </fieldset>

              <div className="profile-form-footer">
                {isLoading && <span className="profile-loading" role="status">Đang tải hồ sơ...</span>}
                <div className="profile-form-actions">
                  <button
                    className="profile-password-button"
                    type="button"
                    disabled={isLoading || isSaving}
                    onClick={() => {
                      setPasswordErrorMessage('');
                      setPasswordSuccessMessage('');
                      setPasswordFields({
                        currentPassword: '',
                        newPassword: '',
                        confirmNewPassword: '',
                      });
                      setIsPasswordDialogOpen(true);
                    }}
                  >
                    Đổi mật khẩu
                  </button>
                  <button
                    className="profile-reset-button"
                    type="button"
                    disabled={!hasChanges || isLoading || isSaving}
                    onClick={() => {
                      setFields(savedFields);
                      setErrorMessage('');
                      setSuccessMessage('');
                    }}
                  >
                    Hủy thay đổi
                  </button>
                  <button
                    className="profile-save-button"
                    type="submit"
                    disabled={!hasChanges || isLoading || isSaving}
                  >
                    {isSaving ? 'Đang lưu...' : 'Lưu thông tin'}
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>

        {isPasswordDialogOpen && (
          <div
            className="password-dialog-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePasswordDialog();
            }}
          >
            <section
              className="password-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="password-dialog-title"
            >
              <header className="password-dialog-heading">
                <div>
                  <span className="profile-eyebrow">BẢO MẬT TÀI KHOẢN</span>
                  <h2 id="password-dialog-title">Đổi mật khẩu</h2>
                  <p>Mật khẩu mới cần có tối thiểu 8 ký tự.</p>
                </div>
                <button
                  className="password-dialog-close"
                  type="button"
                  aria-label="Đóng cửa sổ đổi mật khẩu"
                  disabled={isChangingPassword}
                  onClick={closePasswordDialog}
                >
                  ×
                </button>
              </header>

              {passwordErrorMessage && (
                <p className="profile-message profile-error" role="alert">
                  {passwordErrorMessage}
                </p>
              )}

              <form className="password-dialog-form" onSubmit={handleChangePassword}>
                <fieldset disabled={isChangingPassword}>
                  <div className="profile-field">
                    <label htmlFor="current-password">Mật khẩu cũ <span>*</span></label>
                    <input
                      id="current-password"
                      name="currentPassword"
                      type="password"
                      autoComplete="current-password"
                      value={passwordFields.currentPassword}
                      onChange={handlePasswordFieldChange}
                      required
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="new-password">Mật khẩu mới <span>*</span></label>
                    <input
                      id="new-password"
                      name="newPassword"
                      type="password"
                      autoComplete="new-password"
                      value={passwordFields.newPassword}
                      onChange={handlePasswordFieldChange}
                      required
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="confirm-new-password">
                      Xác nhận mật khẩu mới <span>*</span>
                    </label>
                    <input
                      id="confirm-new-password"
                      name="confirmNewPassword"
                      type="password"
                      autoComplete="new-password"
                      value={passwordFields.confirmNewPassword}
                      onChange={handlePasswordFieldChange}
                      required
                    />
                  </div>
                </fieldset>

                <div className="password-dialog-actions">
                  <button
                    className="password-cancel-button"
                    type="button"
                    disabled={isChangingPassword}
                    onClick={closePasswordDialog}
                  >
                    Hủy
                  </button>
                  <button
                    className="profile-save-button"
                    type="submit"
                    disabled={isChangingPassword}
                  >
                    {isChangingPassword ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default Profile;
