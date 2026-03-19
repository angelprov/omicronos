import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { getLocale } from "@/lib/i18n";
import { setLanguageAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const locale = await getLocale();

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>Settings & governance</CardTitle>
        <CardDescription>Workspace config, permissions, integrations, and audit visibility</CardDescription>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Language / Γλώσσα</CardTitle>
          <CardDescription>Choose app language (English / Ελληνικά)</CardDescription>
          <form action={setLanguageAction} className="mt-3 flex items-center gap-2">
            <select name="language" defaultValue={locale} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="en">English</option>
              <option value="el">Ελληνικά</option>
            </select>
            <button className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Save</button>
          </form>
        </Card>

        <Card>
          <CardTitle>Permissions model</CardTitle>
          <p className="mt-2 text-sm text-zinc-600">
            Owner, Manager, Contributor with permission-gated write actions for CRM, tasks, AI approvals, and automations.
          </p>
        </Card>
      </div>
    </div>
  );
}
