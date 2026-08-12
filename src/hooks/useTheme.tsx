import { useContext, useEffect, type ReactNode } from "react";
import { useProfile, useUpsertProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { ThemeContext, type Theme } from "@/lib/theme-context";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const upsertProfile = useUpsertProfile();

  const theme = (profile?.theme as Theme) ?? "dark";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  function setTheme(t: Theme) {
    const root = document.documentElement;
    root.classList.toggle("dark", t === "dark");
    if (user) {
      upsertProfile.mutateAsync({ id: user.id, theme: t }).catch(() => {});
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
