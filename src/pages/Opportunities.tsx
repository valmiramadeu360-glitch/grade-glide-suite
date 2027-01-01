import { Link } from "react-router-dom";
import { ShoppingBag, FileText, Store, ArrowUpRight } from "lucide-react";

const destinations = [
  { title: "Mercado universitário", description: "Encontre produtos, comidas e serviços publicados na sua universidade. Negocie diretamente com o vendedor.", to: "/marketplace", icon: ShoppingBag, action: "Explorar o Mercado" },
  { title: "Editais e bolsas", description: "Consulte os editais disponíveis, leia os detalhes e adicione o prazo de inscrição aos seus lembretes.", to: "/campus/scholarships", icon: FileText, action: "Ver editais e bolsas" },
  { title: "Sua loja", description: "Crie sua loja universitária ou gerencie seus anúncios de produtos, serviços e comidas.", to: "/marketplace/minha-loja", icon: Store, action: "Gerenciar minha loja" },
];

export default function Opportunities() {
  return (
    <div className="page-stack">
      <header>
        <p className="text-caption font-semibold uppercase tracking-widest text-primary">Sua vida universitária</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Oportunidades</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Encontre apoio para estudar, serviços para o dia a dia e espaço para empreender.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {destinations.map(({ title, description, to, icon: Icon, action }) => (
          <Link key={to} to={to} className="glass-card group flex flex-col rounded-2xl border border-border p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Icon className="h-6 w-6" /></span>
            <h2 className="mt-4 text-lg font-bold">{title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
            <span className="mt-6 flex min-h-11 items-center gap-2 text-sm font-bold text-primary">{action}<ArrowUpRight className="h-4 w-4" /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}