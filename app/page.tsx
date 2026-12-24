import { HomeBody } from "@/components/home/HomeBody";
import { Lampe } from "@/components/home/intros/Lampe";
import { Shell } from "@/components/home/Shell";

export default function Home() {
  return (
    <Shell dark>
      <Lampe />
      <HomeBody />
    </Shell>
  );
}
