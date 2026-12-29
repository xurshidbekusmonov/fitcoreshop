import { ProductView, productMetadata } from "@/views/productPage";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  return productMetadata((await params).id, "uz");
}

export default async function Page({ params }: Props) {
  return <ProductView id={(await params).id} lang="uz" />;
}
