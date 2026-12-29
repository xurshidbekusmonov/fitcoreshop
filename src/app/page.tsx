import { HomeView, homeMetadata } from "@/views/homePage";

// Served from the CDN; product changes expire it through the catalog cache tag.
export const revalidate = 60;

export const metadata = homeMetadata("uz");

export default function Home() {
  return <HomeView lang="uz" />;
}
