import { CatalogView, catalogMetadata } from "@/views/catalogPages";

export const dynamic = "force-dynamic";

export const generateMetadata = () => catalogMetadata("ru");

export default function Page() {
  return <CatalogView lang="ru" />;
}
