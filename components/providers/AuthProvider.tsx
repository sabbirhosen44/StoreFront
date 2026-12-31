"use client";

import { useAppDispatch, useAppSelector } from "@/store";
import { logout, setProfile } from "@/store/slices/authSlice";
import { API_BASE_URL } from "@/lib/constants";
import { normalizeUser } from "@/lib/api";
import Cookies from "js-cookie";
import { useEffect } from "react";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { user, accessToken } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const token = Cookies.get("access_token") || accessToken;

    if (token && !user) {
      fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error("Session expired");
          return res.json();
        })
        .then((profileData) => {
          dispatch(setProfile(normalizeUser(profileData)));
        })
        .catch(() => {
          dispatch(logout());
        });
    }
  }, [dispatch, user, accessToken]);

  return <>{children}</>;
}
