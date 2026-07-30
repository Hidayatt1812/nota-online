"use client";

import { useState, useEffect } from "react";
import { Building2, Palette, Hash, Save, RotateCcw, Moon, Sun, Monitor } from "lucide-react";
import toast from "react-hot-toast";
import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ImageUpload } from "@/components/ui/image-upload";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/store/settings-store";
import { useTheme } from "@/components/theme-provider";
import { useMounted } from "@/hooks/use-mounted";
import { CURRENCY_LIST } from "@/lib/currency";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import type { Settings } from "@/types/invoice";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const mounted = useMounted();
  const stored = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);
  const { theme, setTheme } = useTheme();

  const [draft, setDraft] = useState<Settings>(stored);

  useEffect(() => {
    // Sync the editable draft whenever the persisted settings change
    // (e.g. after hydration or a reset).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(stored);
  }, [stored]);

  const patchBusiness = (patch: Partial<Settings["business"]>) =>
    setDraft((d) => ({ ...d, business: { ...d.business, ...patch } }));

  const save = () => {
    updateSettings(draft);
    toast.success("Settings saved");
  };

  const reset = () => {
    resetSettings();
    setDraft(DEFAULT_SETTINGS);
    toast.success("Settings reset to defaults");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[var(--foreground)]">Settings</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Defaults applied to every new invoice you create.
            </p>
          </div>
          <div className="hidden gap-2 sm:flex">
            <Button variant="outline" size="sm" onClick={reset}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
            <Button size="sm" onClick={save}>
              <Save className="h-4 w-4" /> Save
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <SectionCard title="Business Profile" icon={Building2} description="Used as the default 'From' details">
            <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
              <div className="w-full sm:w-44">
                <ImageUpload value={draft.business.logo} onChange={(v) => patchBusiness({ logo: v })} label="Business logo" aspect="aspect-[3/2]" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Business Name" className="sm:col-span-2">
                  <Input value={draft.business.name} onChange={(e) => patchBusiness({ name: e.target.value })} placeholder="Acme Inc." />
                </Field>
                <Field label="Phone">
                  <Input value={draft.business.phone} onChange={(e) => patchBusiness({ phone: e.target.value })} />
                </Field>
                <Field label="Email">
                  <Input value={draft.business.email} onChange={(e) => patchBusiness({ email: e.target.value })} />
                </Field>
                <Field label="Website">
                  <Input value={draft.business.website} onChange={(e) => patchBusiness({ website: e.target.value })} />
                </Field>
                <Field label="Tax Number">
                  <Input value={draft.business.taxNumber} onChange={(e) => patchBusiness({ taxNumber: e.target.value })} />
                </Field>
                <Field label="Address" className="sm:col-span-2">
                  <Textarea value={draft.business.address} onChange={(e) => patchBusiness({ address: e.target.value })} className="min-h-[70px]" />
                </Field>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Invoice Defaults" icon={Hash} description="Numbering and currency preferences">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Default Currency">
                <Select value={draft.defaultCurrency} onChange={(e) => setDraft((d) => ({ ...d, defaultCurrency: e.target.value as Settings["defaultCurrency"] }))}>
                  {CURRENCY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Default Tax (%)">
                <Input type="number" min={0} max={100} step="any" value={draft.defaultTax} onChange={(e) => setDraft((d) => ({ ...d, defaultTax: e.target.value === "" ? 0 : parseFloat(e.target.value) }))} />
              </Field>
              <Field label="Invoice Prefix">
                <Input value={draft.invoicePrefix} onChange={(e) => setDraft((d) => ({ ...d, invoicePrefix: e.target.value }))} placeholder="INV" />
              </Field>
              <Field label="Invoice Footer / Default Note">
                <Input value={draft.invoiceFooter} onChange={(e) => setDraft((d) => ({ ...d, invoiceFooter: e.target.value }))} placeholder="Thank you for your business!" />
              </Field>
            </div>
          </SectionCard>

          <SectionCard title="Appearance" icon={Palette} description="Choose how Nota Online looks">
            <div className="grid grid-cols-3 gap-3">
              <ThemeOption label="Light" active={mounted && theme === "light"} onClick={() => setTheme("light")} icon={Sun} />
              <ThemeOption label="Dark" active={mounted && theme === "dark"} onClick={() => setTheme("dark")} icon={Moon} />
              <ThemeOption label="System" active={false} onClick={() => {
                const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
                setTheme(prefersDark ? "dark" : "light");
                toast.success("Matched system theme");
              }} icon={Monitor} />
            </div>
          </SectionCard>

          <div className="flex gap-2 sm:hidden">
            <Button variant="outline" onClick={reset} className="flex-1">
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
            <Button onClick={save} className="flex-1">
              <Save className="h-4 w-4" /> Save
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function ThemeOption({
  label,
  active,
  onClick,
  icon: Icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors",
        active
          ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--primary)]"
          : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:border-[var(--muted)]"
      )}
    >
      <Icon className="h-5 w-5" />
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}
