import { CatalogView, catalogMetadata } from "@/views/catalogPages";

export const dynamic = "force-dynamic";

export const generateMetadata = () => catalogMetadata("uz");

export default function Page() {
  return <CatalogView lang="uz" />;
}
