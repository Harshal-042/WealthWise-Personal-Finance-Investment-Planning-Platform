import { useEffect, useState } from 'react';
import { api } from '../services/api';

export interface AdminBootstrapStatus {
  loading: boolean;
  adminClaimed: boolean;
  adminEmailHint: string | null;
  passcodeConfigured: boolean;
}

export function useAdminStatus(): AdminBootstrapStatus {
  const [status, setStatus] = useState<AdminBootstrapStatus>({
    loading: true,
    adminClaimed: false,
    adminEmailHint: null,
    passcodeConfigured: false,
  });

  useEffect(() => {
    let active = true;
    api
      .get('/auth/admin-status')
      .then((res) => {
        if (!active) return;
        setStatus({
          loading: false,
          adminClaimed: Boolean(res.data?.adminClaimed),
          adminEmailHint: res.data?.adminEmailHint || null,
          passcodeConfigured: Boolean(res.data?.passcodeConfigured),
        });
      })
      .catch(() => {
        if (active) {
          setStatus((prev) => ({ ...prev, loading: false }));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return status;
}
