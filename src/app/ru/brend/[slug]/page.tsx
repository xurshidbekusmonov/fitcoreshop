import { BrandView, brandMetadata } from "@/views/catalogPages";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return brandMetadata((await params).slug, "ru");
}

export default async function Page({ params }: Props) {
  return <BrandView slug={(await params).slug} lang="ru" />;
}
