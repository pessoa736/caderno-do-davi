import { Link } from "@/components/ui/link";
import { RotaAntiga } from "@/components/rota-antiga";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl space-y-2 py-16 text-center">
      <RotaAntiga />
      <h1 className="text-2xl font-bold">Não achei essa página</h1>
      <Link href="/" className="text-sm underline">
        voltar ao início
      </Link>
    </div>
  );
}
