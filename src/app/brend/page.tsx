import { BrandsView, brandsMetadata } from "@/views/catalogPages";

export const dynamic = "force-dynamic";

export const generateMetadata = () => brandsMetadata("uz");

export default function Page() {
  return <BrandsView lang="uz" />;
}
