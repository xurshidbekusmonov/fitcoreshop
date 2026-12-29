import { BrandsView, brandsMetadata } from "@/views/catalogPages";

export const dynamic = "force-dynamic";

export const generateMetadata = () => brandsMetadata("ru");

export default function Page() {
  return <BrandsView lang="ru" />;
}
