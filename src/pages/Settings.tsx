import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  SlidersHorizontal,
  Bell,
  Shield,
  Database,
  CreditCard,
  LogOut,
  Mail,
  Globe,
  Download,
  Upload,
  Sun,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useProfile, useUpsertProfile, type Profile } from "@/hooks/useProfile";
import { useTheme } from "@/hooks/useTheme";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AppLayout } from "@/components/AppLayout";

type Section = "account" | "preferences" | "notifications" | "privacy" | "data" | "billing";

const SECTIONS: Array<{ id: Section; label: string; icon: typeof User; description: string }> = [
  { id: "account", label: "Account", icon: User, description: "Manage your account info" },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal, description: "Customize your experience" },
  { id: "notifications", label: "Notifications", icon: Bell, description: "Control your alerts" },
  { id: "privacy", label: "Privacy", icon: Shield, description: "Manage your privacy settings" },
  { id: "data", label: "Data & Sync", icon: Database, description: "Export and sync your data" },
  { id: "billing", label: "Billing", icon: CreditCard, description: "Manage your subscription" },
];

export default function Settings() {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const upsertProfile = useUpsertProfile();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [section, setSection] = useState<Section>("account");

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  const [language, setLanguage] = useState("en");
  const [defaultCategory, setDefaultCategory] = useState("CURRENT");
  const [defaultType, setDefaultType] = useState("ALL");

  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush, setNotifPush] = useState(false);
  const [notifNewEp, setNotifNewEp] = useState(true);
  const [notifRecommend, setNotifRecommend] = useState(false);
  const [notifActivity, setNotifActivity] = useState(true);

  const [profilePublic, setProfilePublic] = useState(true);
  const [showStats, setShowStats] = useState(true);
  const [showActivity, setShowActivity] = useState(false);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username ?? "");
      setBio(profile.bio ?? "");
      setLanguage(profile.language ?? "en");
      setDefaultCategory(profile.default_category ?? "CURRENT");
      setDefaultType(profile.default_type ?? "ALL");
      setNotifEmail(profile.notif_email ?? true);
      setNotifPush(profile.notif_push ?? false);
      setNotifNewEp(profile.notif_new_ep ?? true);
      setNotifRecommend(profile.notif_recommend ?? false);
      setNotifActivity(profile.notif_activity ?? true);
      setProfilePublic(profile.profile_public ?? true);
      setShowStats(profile.show_stats ?? true);
      setShowActivity(profile.show_activity ?? false);
    }
  }, [profile]);

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : "OS";
  const currentSection = SECTIONS.find((s) => s.id === section)?.label ?? "";

  async function saveAccount() {
    if (!user) return;
    setSavingAccount(true);
    try {
      await upsertProfile.mutateAsync({ id: user.id, username, bio: bio || null });
      toast({ title: "Account updated", description: "Your changes have been saved." });
    } catch (err) {
      toast({ title: "Update failed", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
    } finally { setSavingAccount(false); }
  }

  async function savePreferences(patch: Partial<Profile>) {
    if (!user) return;
    try { await upsertProfile.mutateAsync({ id: user.id, ...patch }); toast({ title: "Preferences saved" }); }
    catch (err) { toast({ title: "Save failed", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" }); }
  }

  async function updateNotif(field: keyof Profile, value: boolean, setter: (v: boolean) => void) {
    setter(value);
    if (!user) return;
    try { await upsertProfile.mutateAsync({ id: user.id, [field]: value }); }
    catch { setter(!value); toast({ title: "Save failed", variant: "destructive" }); }
  }

  async function updatePrivacy(field: keyof Profile, value: boolean, setter: (v: boolean) => void) {
    setter(value);
    if (!user) return;
    try { await upsertProfile.mutateAsync({ id: user.id, [field]: value }); }
    catch { setter(!value); toast({ title: "Save failed", variant: "destructive" }); }
  }

  function handleSignOut() { signOut().then(() => navigate("/", { replace: true })); }
  function exportLibrary() { toast({ title: "Export started", description: "Your file will download shortly." }); }

  return (
    <AppLayout settingsSection={section}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account and preferences.</p> */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_1fr]">
          {/* Section nav */}
          <nav className="flex flex-row gap-1 overflow-x-auto pb-2 scrollbar-hide lg:flex-col lg:overflow-visible lg:pb-0">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const active = section === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={cn(
                    "flex flex-shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all lg:w-full",
                    active
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground",
                  )}
                >
                  <Icon className={cn("h-[18px] w-[18px]", active ? "text-primary" : "text-muted-foreground")} />
                  {s.label}
                </button>
              );
            })}
            <button onClick={handleSignOut} className="flex flex-shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-all hover:bg-destructive/10 lg:w-full">
              <LogOut className="h-[18px] w-[18px]" />
              Sign out
            </button>
          </nav>

            {section === "account" && (
              <SettingsCard
                title="Account"
                description="Update your profile and account information."
              >
                {/* Top */}
                <div className="grid gap-8 md:grid-cols-[120px_1fr]">
                  {/* Left */}
                  <div className="flex flex-col items-center">
                    <Avatar className="h-24 w-24 rounded-2xl">
                      <AvatarFallback className="rounded-2xl bg-gradient-to-br from-primary/80 to-accent/80 text-2xl font-bold text-primary-foreground">
                        {initials}
                      </AvatarFallback>
                    </Avatar>

                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4 w-full rounded-xl"
                      disabled //Funtionality not implemented yet
                    >
                      <Upload className="h-4 w-10" />
                      Upload photo
                    </Button>

                    <p className="mt-2 text-center text-xs text-muted-foreground">
                      JPG, PNG or GIF.
                      <br />
                      Max 2MB.
                    </p>
                  </div>

                  {/* Right */}
                  <div className="space-y-5">
                    <Field label="Username">
                      <Input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="rounded-xl bg-secondary/60"
                        placeholder="Your display name"
                      />
                    </Field>

                    <Field label="Email">
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          value={user?.email ?? ""}
                          disabled
                          className="rounded-xl bg-secondary/40 pl-9 text-muted-foreground"
                        />
                      </div>
                    </Field>
                  </div>
                </div>

                <div className="mt-8 border-t border-border pt-6">
                  <Field label="Bio">
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={4}
                      placeholder="Tell others about yourself..."
                      className="w-full rounded-xl border border-border bg-secondary/60 px-3 py-2 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </Field>
                </div>

                <div className="mt-6 flex justify-end border-t border-border pt-6">
                  <Button
                    onClick={saveAccount}
                    disabled={savingAccount}
                    className="rounded-xl px-6"
                  >
                    {savingAccount ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </SettingsCard>
            )}

            
            {section === "preferences" && (
              <SettingsCard title="Preferences" description="Customize how OtakuShelf works for you.">
                <Field label="Default category for new entries">
                  <Select value={defaultCategory} onValueChange={(v) => { setDefaultCategory(v); savePreferences({ default_category: v }); }}>
                    <SelectTrigger className="rounded-xl bg-secondary/60"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CURRENT">Watching / Reading</SelectItem>
                      <SelectItem value="PLANNING">Plan to Watch / Read</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="DROPPED">Dropped</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Default content type filter" className="mt-4">
                  <Select value={defaultType} onValueChange={(v) => { setDefaultType(v); savePreferences({ default_type: v }); }}>
                    <SelectTrigger className="rounded-xl bg-secondary/60"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All</SelectItem>
                      <SelectItem value="ANIME">Anime</SelectItem>
                      <SelectItem value="MANGA">Manga</SelectItem>
                      <SelectItem value="LIGHT_NOVEL">Light Novel</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Theme" className="mt-4">
                  <div className="flex gap-2">
                    <button onClick={() => setTheme("dark")} className={cn(
                      "flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all",
                      theme === "dark" ? "border-primary bg-primary/15 text-primary" : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground",
                    )}>
                      <Moon className="h-4 w-4" /> Dark
                    </button>
                    <button onClick={() => setTheme("light")} className={cn(
                      "flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all",
                      theme === "light" ? "border-primary bg-primary/15 text-primary" : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground",
                    )}>
                      <Sun className="h-4 w-4" /> Light
                    </button>
                  </div>
                </Field>
                <Field label="Language" className="mt-4">
                  <Select value={language} onValueChange={(v) => { setLanguage(v); savePreferences({ language: v }); }}>
                    <SelectTrigger className="rounded-xl bg-secondary/60"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="ja">日本語</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </SettingsCard>
            )}

            {section === "notifications" && (
              <SettingsCard title="Notifications" description="Choose what you want to be notified about. Changes save automatically.">
                <ToggleRow icon={Mail} title="Email notifications" description="Receive updates via email" checked={notifEmail} onChange={(v) => updateNotif("notif_email", v, setNotifEmail)} />
                <ToggleRow icon={Bell} title="Push notifications" description="Get alerts in your browser" checked={notifPush} onChange={(v) => updateNotif("notif_push", v, setNotifPush)} />
                <div className="border-t border-border pt-4">
                  <ToggleRow icon={null} title="New episodes & chapters" description="When a title you're tracking updates" checked={notifNewEp} onChange={(v) => updateNotif("notif_new_ep", v, setNotifNewEp)} />
                  <ToggleRow icon={null} title="Recommendations" description="New titles you might like" checked={notifRecommend} onChange={(v) => updateNotif("notif_recommend", v, setNotifRecommend)} />
                  <ToggleRow icon={null} title="Activity summary" description="Weekly digest of your library activity" checked={notifActivity} onChange={(v) => updateNotif("notif_activity", v, setNotifActivity)} />
                </div>
              </SettingsCard>
            )}

            {section === "privacy" && (
              <SettingsCard title="Privacy" description="Control your visibility and data sharing. Changes save automatically.">
                <ToggleRow icon={Globe} title="Public profile" description="Allow other users to view your profile" checked={profilePublic} onChange={(v) => updatePrivacy("profile_public", v, setProfilePublic)} />
                <ToggleRow icon={null} title="Show library stats" description="Display your watching/reading stats publicly" checked={showStats} onChange={(v) => updatePrivacy("show_stats", v, setShowStats)} />
                <ToggleRow icon={null} title="Show activity" description="Let others see your recent activity" checked={showActivity} onChange={(v) => updatePrivacy("show_activity", v, setShowActivity)} />
              </SettingsCard>
            )}

            {section === "data" && (
              <SettingsCard title="Data & Sync" description="Export, import, or sync your library data.">
                <DataRow icon={Download} title="Export library" description="Download your full library as CSV" action={<Button variant="outline" size="sm" className="rounded-xl" onClick={exportLibrary}>Export</Button>} />
                <DataRow icon={Upload} title="Import from AniList" description="Sync your AniList entries automatically" action={<Button variant="outline" size="sm" className="rounded-xl" onClick={() => toast({ title: "Coming soon", description: "AniList import is in development." })}>Connect</Button>} />
                <DataRow icon={Database} title="Storage" description="Your data is stored securely on Supabase" action={<span className="text-sm font-medium text-status-completed">Secure</span>} />
              </SettingsCard>
            )}

            {section === "billing" && (
              <SettingsCard title="Billing" description="Manage your subscription and payment methods.">
                <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 to-accent/5 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-primary">Free Plan</p>
                      <p className="mt-1 font-display text-lg font-bold">You're on the free plan</p>
                    </div>
                    <CreditCard className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">Upgrade for unlimited entries, custom themes, and more.</p>
                  <Button className="mt-4 rounded-xl" onClick={() => toast({ title: "Coming soon", description: "Premium plans are coming soon." })}>
                    Upgrade to Premium
                  </Button>
                </div>
                <div className="mt-4">
                  <DataRow icon={CreditCard} title="Payment methods" description="No payment methods on file" action={<span className="text-sm text-muted-foreground">—</span>} />
                </div>
              </SettingsCard>
            )}
          </div>
        </div>
    </AppLayout>
  );
}

function SettingsCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function ToggleRow({ icon: Icon, title, description, checked, onChange }: { icon: typeof Bell | null; title: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-secondary/60">
            <Icon className="h-[18px] w-[18px] text-muted-foreground" />
          </div>
        )}
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function DataRow({ icon: Icon, title, description, action }: { icon: typeof Download; title: string; description: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-secondary/60">
          <Icon className="h-[18px] w-[18px] text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
