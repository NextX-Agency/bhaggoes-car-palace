import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminFrame } from "@/components/admin-frame";
import { AdminVehicleEditor } from "@/components/admin-vehicle-editor";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminVehicleTemplates, getSettings } from "@/lib/data";
import { parseLocations } from "@/lib/domain";

export const metadata = { title: "Nieuwe auto" };

export default async function NewVehiclePage() {
  const { user } = await requireAdmin();
  const [templates, settings] = await Promise.all([getAdminVehicleTemplates(), getSettings()]);
  return <AdminFrame active="/admin/inventory" email={user.email ?? "Beheerder"} title="Nieuwe auto" actions={<Link className="button button-ghost button-sm" href="/admin/inventory"><ArrowLeft size={15} /> Voorraad</Link>}><p className="admin-inventory-intro">Meerdere auto’s tegelijk toevoegen? Gebruik <Link href="/admin/inventory/bulk">Snel uploaden</Link>: sleep de foto’s erin en sla alles in één keer op.</p><AdminVehicleEditor templates={templates} locations={parseLocations(settings.address)} /></AdminFrame>;
}
