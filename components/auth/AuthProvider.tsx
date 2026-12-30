"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User } from '@/types';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { getDashboardRouteForRole } from '@/lib/role-routing';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (userDataOrToken: string | User, maybeUserData?: User) => void;
  updateUser: (userData: Partial<User>) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const freshUser = await authService.getCurrentUser();
      setUser(freshUser);
      if (typeof window !== 'undefined' && freshUser) {
        localStorage.setItem('user', JSON.stringify(freshUser));
      }
      return freshUser;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);

        // 1. If arrived due to device conflict, clear tokens immediately and NEVER call refreshUser()
        if (urlParams.get('reason') === 'device_conflict') {
          try {
            localStorage.removeItem('access_token');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          } catch (_) {}
          setUser(null);
          setIsLoading(false);
          return;
        }

        try {
          const cached = localStorage.getItem('user');
          if (cached) {
            setUser(JSON.parse(cached));
          }
        } catch (_) {}

        const urlToken = urlParams.get('token');
        if (urlToken) {
          localStorage.setItem('access_token', urlToken);
        }

        // 2. If on login or signup page and no token exists at all, do not fire /me
        const hasToken =
          Boolean(localStorage.getItem('access_token')) ||
          Boolean(localStorage.getItem('token')) ||
          document.cookie.includes('access_token=');
        const isAuthPage =
          window.location.pathname.startsWith('/login') ||
          window.location.pathname.startsWith('/signup');

        if (isAuthPage && !hasToken) {
          setUser(null);
          setIsLoading(false);
          return;
        }
      }

      try {
        await refreshUser();
      } catch (_) {}
      setIsLoading(false);
    };

    checkAuth();
  }, [refreshUser]);

  useEffect(() => {
    if (!isLoading) {
      const isAuthRoute = pathname === '/login/user' || pathname === '/signup';
      const isVerifyRoute = pathname === '/verify-phone' || pathname === '/verify-email';
      const isAdminLoginRoute = pathname === '/login/admin';
      const isSelectRoleRoute = pathname === '/select-role' || pathname === '/role-selection';
      const isOnboardingRoute = pathname === '/onboarding';
      const isCreatorOnboardingRoute = pathname === '/onboarding/influencer';
      const isPublicRoute =
        pathname === '/' ||
        pathname.startsWith('/about') ||
        pathname.startsWith('/careers') ||
        pathname.startsWith('/blog') ||
        pathname.startsWith('/contact') ||
        pathname.startsWith('/help') ||
        pathname.startsWith('/download') ||
        pathname.startsWith('/features') ||
        pathname.startsWith('/privacy') ||
        pathname.startsWith('/terms') ||
        pathname.startsWith('/refund') ||
        pathname.startsWith('/vision') ||
        pathname.startsWith('/mission') ||
        pathname.startsWith('/pricing') ||
        pathname.startsWith('/social-platforms') ||
        pathname.startsWith('/cancellation-and-refund-policy') ||
        pathname.startsWith('/privacy-policy') ||
        pathname.startsWith('/terms-and-conditions') ||
        pathname.startsWith('/legal');
      const isAdminRoute = pathname?.startsWith('/admin');

      // 1. Unauthenticated users handling
      if (!user) {
        if (
          !isPublicRoute &&
          !isAuthRoute &&
          !isVerifyRoute &&
          !isAdminLoginRoute &&
          !isSelectRoleRoute &&
          !isOnboardingRoute &&
          !isCreatorOnboardingRoute
        ) {
          try {
            sessionStorage.setItem('auth_redirect_after', pathname);
          } catch (_) {}
          router.replace(isAdminRoute ? '/login/admin' : '/login/user');
        }
        return;
      }

      // 2. Authenticated users handling
      const role = user.role;
      const explicitOnboardingComplete = Boolean(
        user.onboardingCompleted ||
        (user as any).onboarding_completed ||
        (user as any).is_completed ||
        (user as any).onboarding_status === 'completed' ||
        role === 'admin'
      );
      const hasActiveBusinessOnboardingStep =
        isOnboardingRoute &&
        typeof window !== 'undefined' &&
        Boolean(sessionStorage.getItem('onboarding_step'));
      const isOnboardingComplete = explicitOnboardingComplete || (
        !hasActiveBusinessOnboardingStep &&
        Boolean(
          (user as any).businessName ||
          (user as any).business_name ||
          (user as any).business
        )
      );

      // 2a: OAuth phone verification requirement
      const userPhone = (user.phone || (user as any).phone_number || (user as any).mobile || '').trim();
      const isOAuthUser = Boolean(
        user.auth_provider === 'google' ||
        (user as any).provider === 'google' ||
        user.auth_provider === 'facebook' ||
        (user as any).provider === 'facebook' ||
        user.auth_provider === 'instagram' ||
        (user as any).provider === 'instagram' ||
        user.auth_provider === 'linkedin' ||
        (user as any).provider === 'linkedin' ||
        user.google_id ||
        (user as any).googleId ||
        (!userPhone && user.email)
      );

      if (!isOAuthUser && !userPhone && !user.phone_verified && !isVerifyRoute) {
        router.replace('/verify-phone');
        return;
      }

      // If already on onboarding, let them stay unless complete
      if (isOnboardingRoute) {
        if (isOnboardingComplete && role !== 'admin') {
          router.replace(getDashboardRouteForRole(role));
        }
        return;
      }
      if (isCreatorOnboardingRoute) {
        // Creator onboarding manages its own completion flow via CreatorOnboardingContainer
        return;
      }

      // If user is selecting role, let them stay if incomplete
      if (isSelectRoleRoute) {
        if (isOnboardingComplete && role !== 'admin') {
          router.replace(getDashboardRouteForRole(role));
        }
        return;
      }

      // Handle users with no selected role
      if (!role) {
        const isCompleting = typeof window !== 'undefined' && sessionStorage.getItem('auth_completing_profile') === '1';
        if (!isSelectRoleRoute && !isVerifyRoute && !isPublicRoute && !isCompleting) {
          if (isAuthRoute) {
            const sp = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
            if (!sp?.get('code')) {
              router.replace('/select-role');
            }
          } else {
            router.replace('/select-role');
          }
        }
        return;
      }

      // If authenticated user with role lands on login or signup
      if (isAuthRoute) {
        if (typeof window !== 'undefined' && sessionStorage.getItem('auth_completing_profile') === '1') {
          return;
        }
        if (!isOnboardingComplete && role !== 'admin') {
          if (role === 'influencer') {
            router.replace('/onboarding/influencer');
          } else {
            router.replace('/onboarding');
          }
        } else {
          let nextTarget = getDashboardRouteForRole(role);
          if (typeof window !== 'undefined') {
            const savedRedirect = sessionStorage.getItem('auth_redirect_after');
            if (savedRedirect && savedRedirect.startsWith('/') && !savedRedirect.startsWith('/login')) {
              nextTarget = savedRedirect;
              sessionStorage.removeItem('auth_redirect_after');
            }
          }
          router.replace(nextTarget);
        }
        return;
      }

      // If authenticated user is on verify-phone page, direct them forward
      if (isVerifyRoute) {
        if (!role) {
          router.replace('/select-role');
        } else if (!isOnboardingComplete && role !== 'admin') {
          router.replace(role === 'influencer' ? '/onboarding/influencer' : '/onboarding');
        } else {
          let nextTarget = getDashboardRouteForRole(role);
          if (typeof window !== 'undefined') {
            const savedRedirect = sessionStorage.getItem('auth_redirect_after');
            if (savedRedirect && savedRedirect.startsWith('/') && !savedRedirect.startsWith('/login')) {
              nextTarget = savedRedirect;
              sessionStorage.removeItem('auth_redirect_after');
            }
          }
          router.replace(nextTarget);
        }
        return;
      }

      // 2b: Admin user logic
      if (role === 'admin') {
        if (isAuthRoute || isAdminLoginRoute || isSelectRoleRoute) {
          router.replace('/admin');
        }
        return;
      }

      // 2c: Non-admin trying to access admin route
      if (isAdminRoute && role !== 'admin') {
        console.warn('Admin access rejected: user does not have admin role.');
        router.replace(getDashboardRouteForRole(role));
        return;
      }
    }
  }, [user, isLoading, pathname, router]);

  const login = (userDataOrToken: string | User, maybeUserData?: User) => {
    let finalUser: User;
    if (typeof userDataOrToken === 'string') {
      const token = userDataOrToken;
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', token);
        localStorage.setItem('token', token);
      }
      if (typeof document !== 'undefined') {
        document.cookie = `access_token=${token}; path=/; max-age=604800; SameSite=Lax`;
      }
      finalUser = maybeUserData || ({} as User);
    } else {
      finalUser = userDataOrToken;
      const token = (finalUser as any).token || (finalUser as any).access_token;
      if (token && typeof window !== 'undefined') {
        localStorage.setItem('access_token', token);
        localStorage.setItem('token', token);
      }
      if (token && typeof document !== 'undefined') {
        document.cookie = `access_token=${token}; path=/; max-age=604800; SameSite=Lax`;
      }
    }

    if (finalUser && typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(finalUser));
    }
    setUser(finalUser);
  };

  const updateUser = (userData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...userData } as User;
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const logout = async () => {
    const wasAdmin = user?.role === 'admin';
    const keysToClear = [
      'access_token',
      'token',
      'auth_token',
      'user',
      'current_user',
      'user_data',
      'business_name',
      'onboarding_business_name',
      'phone_verification_token',
      'verification_token',
      'creator_onboarding_draft',
      'creator_onboarding_step',
      'creator_onboarding_data',
      'website_builder_session_id',
      'website_builder_owner_id',
      'website_builder_context',
      'website_builder_messages',
      'website_builder_site_data',
      'business_selected_services',
      'selected_services',
      'business_online_presence',
      'business_website_url',
      'business_details_data',
      'brand_preferences_data',
      'website_selected_photos',
      'google_maps_place_data',
      'google_maps_website_url',
      'google_maps_category',
      'google_maps_logo',
      'google_maps_selected_photos',
      'marketplace_platforms_data',
      'wholesale_b2b_platforms_data',
      'selected_role',
      'onboarding_step',
      'show_onboarding_plan',
      'onboarding_initial_restored',
      'user_active_modal',
    ];
    keysToClear.forEach((k) => {
      try {
        localStorage.removeItem(k);
        sessionStorage.removeItem(k);
      } catch (_) {}
    });

    // Also purge all creator onboarding draft keys matching prefix
    try {
      if (typeof window !== 'undefined') {
        Object.keys(localStorage).forEach((k) => {
          if (k.startsWith('creator_onboarding_') || k.startsWith('onboarding_')) {
            localStorage.removeItem(k);
          }
        });
        sessionStorage.clear();
      }
    } catch (_) {}

    if (typeof document !== 'undefined') {
      document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    }

    try {
      await authService.logout();
    } catch (_) {}

    setUser(null);
    const targetUrl = wasAdmin ? '/login/admin' : '/login/user';
    if (typeof window !== 'undefined') {
      window.location.href = targetUrl;
    } else {
      router.replace(targetUrl);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, updateUser, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
