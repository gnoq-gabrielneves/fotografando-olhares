import type { ReactNode } from "react";
import {
  PRIVACY_CONFIG,
  PRIVACY_PENDING_TEXT,
} from "../privacy-config";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <div className="space-y-2 text-sm leading-relaxed text-slate-700">
        {children}
      </div>
    </section>
  );
}

function Pending({ value }: { value: string }) {
  if (!value.startsWith(PRIVACY_PENDING_TEXT)) return <>{value}</>;
  return (
    <mark className="rounded bg-amber-100 px-1 text-amber-900">{value}</mark>
  );
}

export function PoliticaPrivacidade() {
  const c = PRIVACY_CONFIG;

  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Política de privacidade
        </h1>
        <p className="text-sm text-slate-500">
          Última atualização: {c.ultimaAtualizacao}
        </p>
        <p className="text-sm leading-relaxed text-slate-700">
          O Fotografando Olhares é um sistema de uso interno para o
          rastreamento de retinopatia diabética. Esta política explica quais
          dados pessoais o sistema guarda, para quê, por quanto tempo e como o
          titular pode exercer seus direitos, conforme a Lei Geral de Proteção
          de Dados (Lei 13.709/2018, LGPD).
        </p>
      </header>

      <Section title="1. Quem é responsável pelos dados">
        <p>
          <strong>Controlador:</strong> <Pending value={c.controlador.nome} />
          {" · "}CNPJ: <Pending value={c.controlador.cnpj} />. É quem decide
          como e para que os dados são usados.
        </p>
        <p>
          <strong>Operador:</strong> <Pending value={c.operador.nome} />
          {" · "}CNPJ: <Pending value={c.operador.cnpj} />. Desenvolve e mantém o sistema e trata os dados somente conforme as
          instruções do controlador.
        </p>
        <p>
          <strong>Encarregado (DPO):</strong>{" "}
          <Pending value={c.encarregado.nome} /> · E-mail:{" "}
          {c.encarregado.email.startsWith(PRIVACY_PENDING_TEXT) ? (
            <Pending value={c.encarregado.email} />
          ) : (
            <a
              href={`mailto:${c.encarregado.email}`}
              className="text-cyan-700 underline underline-offset-2 hover:text-cyan-800"
            >
              {c.encarregado.email}
            </a>
          )}
          .
        </p>
      </Section>

      <Section title="2. Quais dados são tratados">
        <p>
          <strong>Pacientes:</strong> nome completo, nome da mãe, sexo, data de
          nascimento, CPF ou CNS, número de prontuário, telefone, endereço,
          zona de moradia e local de atendimento. Também são registrados dados
          de saúde, considerados sensíveis pela LGPD (art. 11): medicamentos em
          uso, uso de insulina, tempo de diagnóstico de diabetes e hipertensão,
          hábitos (tabagismo e atividade física), histórico de exame
          oftalmológico, acuidade visual, resultado da retinografia e laudo por
          olho.
        </p>
        <p>
          <strong>Usuários do sistema</strong> (extensionistas, laudadores e
          administradores): nome, e-mail, foto de perfil opcional, função e
          registro das ações feitas no sistema.
        </p>
      </Section>

      <Section title="3. Para que os dados são usados">
        <ul className="list-disc space-y-1 pl-5">
          <li>Cadastrar e acompanhar pacientes na triagem de retinopatia.</li>
          <li>Emitir laudos, documentos clínicos e orientar o retorno.</li>
          <li>
            Gerar indicadores e relatórios do programa, sem identificar
            pacientes sempre que possível.
          </li>
          <li>
            Garantir a segurança do sistema e manter o registro de quem acessou
            ou alterou cada informação.
          </li>
        </ul>
        <p>
          Os dados não são vendidos nem usados para publicidade.
        </p>
      </Section>

      <Section title="4. Base legal">
        <p>
          <Pending value={c.baseLegal} />.
        </p>
      </Section>

      <Section title="5. Com quem os dados são compartilhados">
        <p>
          Os dados ficam acessíveis apenas aos usuários autorizados da
          organização responsável pelo atendimento. O sistema usa provedores de
          infraestrutura em nuvem para hospedagem e banco de dados, que atuam
          como suboperadores e podem armazenar dados fora do Brasil, com as
          salvaguardas previstas no art. 33 da LGPD. Os dados também podem ser
          compartilhados quando houver obrigação legal ou ordem judicial.
        </p>
      </Section>

      <Section title="6. Por quanto tempo os dados são guardados">
        <p>
          Os registros clínicos são mantidos <Pending value={c.retencao} />.
          Depois desse prazo, são eliminados ou anonimizados.
        </p>
      </Section>

      <Section title="7. Segurança">
        <p>
          O acesso exige login individual. Cada organização vê apenas os
          próprios dados, as conexões são criptografadas (HTTPS) e as ações
          importantes, como cadastro, edição, exclusão e exportação, ficam
          registradas com usuário e data.
        </p>
      </Section>

      <Section title="8. Cookies">
        <p>
          O sistema usa apenas cookies necessários para manter o usuário
          conectado. Não há cookies de publicidade nem ferramentas de
          rastreamento ou análise de navegação.
        </p>
      </Section>

      <Section title="9. Direitos do titular">
        <p>
          Pelo art. 18 da LGPD, o titular pode pedir confirmação de que seus
          dados são tratados, acesso, correção, anonimização, informação sobre
          compartilhamento e revogação do consentimento, quando ele for a base
          legal. A eliminação pode ser limitada pelo dever legal de guarda do
          prontuário. Os pedidos devem ser feitos ao encarregado (DPO), pelo
          contato da seção 1, e também é possível reclamar à Autoridade
          Nacional de Proteção de Dados (ANPD).
        </p>
      </Section>

      <Section title="10. Alterações">
        <p>
          Esta política pode ser atualizada. A data da última revisão fica
          sempre no topo da página.
        </p>
      </Section>
    </article>
  );
}
