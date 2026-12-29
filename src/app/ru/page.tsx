import { HomeView, homeMetadata } from "@/views/homePage";

// Served from the CDN; product changes expire it through the catalog cache tag.
export const revalidate = 60;

export const metadata = homeMetadata("ru");

export default function Home() {
  return <HomeView lang="ru" />;
}
