import { redirect } from "next/navigation";

/** A raiz não tem conteúdo próprio: quem está logado vai para a home. */
export default function RootPage() {
  redirect("/home");
}
