"use client";

import React, { createContext, useCallback, useEffect, useRef, useState } from "react";
import { httpClient } from "@/config/http-client";
import { generateMenuFromWhoami } from "@/lib/whoami-menu";
import { flattenWhoamiPermissionsToLegacy } from "@/lib/whoami-flatten";
import { getDashboardRouteFromWhoami } from "@/lib/whoami-permissions";
import { checkPermission } from "@/lib/permission-helpers";
import {
    canAccessOrganization,
    getUserOrganizationIds,
    isAdminRole,
    isInstructorRole,
    isLearnerRole,
    isSuperadminRole,
} from "@/lib/role-utils";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { User } from "@/common/enums/role.enum";
import { WhoamiResponse } from "@/types/whoami";
import type { AuthUser } from "@/types/auth";
import { useUser } from "@/hooks/use-user";
import { useSidebar } from "@/hooks/use-sidebar";

const authPages = ["/signin", "/signup", "/"];

interface AuthState {
    user: User | null;
    whoamiUser: WhoamiResponse | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
}

type CachedAuth = {
    token: string | null;
    whoami: WhoamiResponse | null;
    user: User | null;
    authUser: AuthUser | null;
    menu: ReturnType<typeof generateMenuFromWhoami> | null;
};

export interface AuthContextType extends AuthState {
    logout: () => void;
    fetchUser: () => Promise<WhoamiResponse | null>;
    // refreshWhoami: () => Promise<void>;
    checkAuth: () => void;
    getDashboardRoute: () => string | null;
    hasPermission: (permission: string) => boolean;
    isInstructor: () => boolean;
    isLearner: () => boolean;
    isSuperadmin: () => boolean;
    isAdmin: () => boolean;
    canAccessOrganization: (organizationId: string) => boolean;
    getUserOrganizationIds: () => string[];
    setCachedWhoami: (token: string, whoamiData: WhoamiResponse, image?: string) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Module-level singleton cache - shared across all hook consumers
let whoamiPromise: Promise<WhoamiResponse | null> | null = null;
let authCache: CachedAuth = {
    token: null,
    whoami: null,
    user: null,
    authUser: null,
    menu: null,
};

interface AuthProviderProps {
    children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const router = useRouter();
    const pathname = usePathname();
    const hasInitializedRef = useRef(false);

    const setUser = useUser((state) => state.setUser);
    const clearUser = useUser((state) => state.clearUser);
    const setMenues = useSidebar((state) => state.setMenues);
    const { selectedRoleId, setSelectedRoleId } = useSidebar();

    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        whoamiUser: null,
        token: null,
        isLoading: true,
        isAuthenticated: false,
    });

    const setCachedWhoami = useCallback(
        (token: string, whoamiData: WhoamiResponse) => {
            const userData: User = {
                userId: whoamiData.userId,
                email: whoamiData.email,
                username: whoamiData.username,
                roles: whoamiData.roles.map(r => r.name),
                permissions: flattenWhoamiPermissionsToLegacy(whoamiData),
                userOrganizations: whoamiData.userOrganizations,
            };

            const authUser: AuthUser = {
                userId: whoamiData.userId,
                email: whoamiData.email,
                username: whoamiData.username,
                image: "", // replace or keep default
                roles: whoamiData.roles.map(r => r.name),
                permissions: userData.permissions,
                access_token: token,
                userOrganizations: whoamiData.userOrganizations as any,
            };

            const storedRoleId = typeof window !== "undefined"
                ? localStorage.getItem("selectedRoleId")
                : null;
            const effectiveRoleId = storedRoleId || selectedRoleId;
            const dynamicMenu = generateMenuFromWhoami(whoamiData, effectiveRoleId);

            authCache = { token, whoami: whoamiData, user: userData, authUser, menu: dynamicMenu };

            setUser(authUser);
            setMenues(dynamicMenu);

            setAuthState({
                token,
                user: userData,
                whoamiUser: whoamiData,
                isLoading: false,
                isAuthenticated: true,
            });
        },
        [setUser, setMenues, selectedRoleId]
    );

    const fetchUser = useCallback(async () => {
        try {
            const token = localStorage.getItem("access_token");
            if (!token) throw new Error("No auth token");

            const whoamiData = await httpClient
                .get("/auth/whoami")
                .then(res => res.data?.data);

            if (!whoamiData) throw new Error("Invalid whoami response");

            setCachedWhoami(token, whoamiData);
            return whoamiData;
        } catch (err) {
            authCache = { token: null, whoami: null, user: null, authUser: null, menu: null };
            throw err;
        }
    }, [setCachedWhoami]);


    const logout = useCallback(() => {
        try {
            sessionStorage.setItem("isLoggingOut", "true");

            localStorage.removeItem("access_token");
            clearUser();

            // Clear module-level cache
            authCache = {
                token: null,
                whoami: null,
                user: null,
                authUser: null,
                menu: null,
            };
            whoamiPromise = null;

            setAuthState({
                user: null,
                whoamiUser: null,
                token: null,
                isLoading: false,
                isAuthenticated: false,
            });

            if (httpClient.defaults.headers.common["Authorization"]) {
                delete httpClient.defaults.headers.common["Authorization"];
            }

            sessionStorage.removeItem("isLoggingOut");

            console.log("User logged out successfully");
            router.push("/signin");
        } catch (error) {
            console.error("Error during logout:", error);
            localStorage.removeItem("access_token");
            sessionStorage.clear();
            router.push("/signin");
        }
    }, [clearUser, router]);

    const hasFetchedInitialWhoami = useRef(false);

    const checkAuth = useCallback(() => {
        if (typeof window === "undefined") return;

        const token = localStorage.getItem("access_token");

        if (!token) {
            setAuthState((prev) => ({
                ...prev,
                isLoading: false,
                isAuthenticated: false,
            }));
            return;
        }

        if (authPages.includes(pathname)) {
            setAuthState((prev) => ({
                ...prev,
                isLoading: false,
                isAuthenticated: false,
            }));
            return;
        }

        setAuthState((prev) => ({ ...prev, token }));
    }, [pathname]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        if (hasInitializedRef.current) return;

        const isLoggingOut = sessionStorage.getItem("isLoggingOut");
        const token = localStorage.getItem("access_token");

        if (!isLoggingOut) {
            checkAuth();

            if (token && !hasFetchedInitialWhoami.current) {
                hasFetchedInitialWhoami.current = true;
                fetchUser();
            }
        } else {
            sessionStorage.removeItem("isLoggingOut");
            setAuthState((prev) => ({
                ...prev,
                isLoading: false,
                isAuthenticated: false,
            }));
        }

        hasInitializedRef.current = true;
    }, [checkAuth, fetchUser]);

    useEffect(() => {
        if (!authState.whoamiUser?.roles?.length) return;
        if (typeof window === "undefined") return;
        const storedRoleId = localStorage.getItem("selectedRoleId");
        if (!selectedRoleId && storedRoleId) {
            setSelectedRoleId(storedRoleId);
        }
        if (!storedRoleId && !selectedRoleId) {
            const firstRoleId = authState.whoamiUser.roles[0]?.id;
            if (firstRoleId) {
                setSelectedRoleId(firstRoleId);
                localStorage.setItem("selectedRoleId", firstRoleId);
            }
        }

    }, [authState.whoamiUser]);

    const getDashboardRoute = useCallback((): string | null => {
        if (!authState.whoamiUser) return null;
        return getDashboardRouteFromWhoami(authState.whoamiUser);
    }, [authState.whoamiUser]);

    const hasPermissionCheck = useCallback(
        (permission: string): boolean => {
            if (!authState.user?.permissions) return false;
            return checkPermission(authState.user.permissions, permission);
        },
        [authState.user]
    );

    const value: AuthContextType = {
        ...authState,
        logout,
        fetchUser,
        checkAuth,
        getDashboardRoute,
        hasPermission: hasPermissionCheck,
        isInstructor: () =>
            authState.user ? isInstructorRole(authState.user.roles) : false,
        isLearner: () =>
            authState.user ? isLearnerRole(authState.user.roles) : false,
        isSuperadmin: () =>
            authState.user ? isSuperadminRole(authState.user.roles) : false,
        isAdmin: () => (authState.user ? isAdminRole(authState.user.roles) : false),
        canAccessOrganization: (organizationId: string) =>
            authState.user
                ? canAccessOrganization(authState.user, organizationId)
                : false,
        getUserOrganizationIds: () =>
            authState.user ? getUserOrganizationIds(authState.user) : [],
        setCachedWhoami,
    };

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    )
}

