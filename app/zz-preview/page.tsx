import KenteBand from "../components/KenteBand";
export default function P() {
  return (
    <main className="bg-[#0b0806] pt-10">
      <KenteBand strip={36} />
      <div className="h-10" />
      <KenteBand strip={60} />
    </main>
  );
}
