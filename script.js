const dadosIniciais = {
  usuarios: [
    { id: "1", nome: "Ana", cpf: "11111111111", senha: "aluno123", papel: "aluno", turma: "1º Ano - Turma 01" },
    { id: "2", nome: "João", cpf: "22222222222", senha: "joao123", papel: "aluno", turma: "1º Ano - Turma 01" },
    { id: "3", nome: "Maria", cpf: "33333333333", senha: "maria123", papel: "aluno", turma: "2º Ano - Turma 01" },
    { id: "4", nome: "Pedro", cpf: "44444444444", senha: "pedro123", papel: "aluno", turma: "2º Ano - Turma 01" },
    { id: "5", nome: "Prof. Carlos", cpf: "99999999999", senha: "prof123", papel: "professor" }
  ],
  notas: [
    { alunoId: "1", disciplina: "Português", avaliacao: "Prova 1", valor: "8.5" },
    { alunoId: "1", disciplina: "Matemática", avaliacao: "Trabalho", valor: "9" }
  ],
  atividades: [
    {
      turma: "1º Ano - Turma 01",
      disciplina: "Português",
      tipo: "Prova",
      data: "2026-12-05",
      descricao: "Interpretação de texto"
    }
  ]
};

let portal = JSON.parse(localStorage.getItem("portal")) || dadosIniciais;
let usuarioAtual = null;

function salvarDados() {
  localStorage.setItem("portal", JSON.stringify(portal));
}

function elemento(id) {
  return document.getElementById(id);
}

function textoSeguro(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[caractere]);
}

function mostrar(id) {
  const el = elemento(id);
  if (el) el.classList.remove("oculto");
}

function esconder(id) {
  const el = elemento(id);
  if (el) el.classList.add("oculto");
}

function iniciarPortal() {
  const formLogin = elemento("form-login");
  if (formLogin) formLogin.addEventListener("submit", fazerLogin);

  const botaoSair = elemento("botao-sair");
  if (botaoSair) botaoSair.addEventListener("click", sair);

  const formNota = elemento("form-nota");
  if (formNota) formNota.addEventListener("submit", adicionarNota);

  const formAtividade = elemento("form-atividade");
  if (formAtividade) formAtividade.addEventListener("submit", adicionarAtividade);

  const seletorTurma = elemento("selecionar-turma");
  if (seletorTurma) seletorTurma.addEventListener("change", mostrarAlunosDaTurma);

  document.querySelectorAll("[data-aba]").forEach(botao => {
    botao.addEventListener("click", () => trocarAba(botao.dataset.aba));
  });

  atualizarOpcoes();
}

document.addEventListener("DOMContentLoaded", iniciarPortal);

function fazerLogin(evento) {
  evento.preventDefault();

  const cpf = elemento("cpf")?.value.replace(/\D/g, "") || "";
  const senha = elemento("senha")?.value || "";
  const usuario = portal.usuarios.find(u => u.cpf === cpf && u.senha === senha);
  const mensagem = elemento("mensagem-login");

  if (!usuario) {
    if (mensagem) mensagem.textContent = "CPF ou senha incorretos.";
    return;
  }

  usuarioAtual = usuario;
  if (mensagem) mensagem.textContent = "";

  esconder("tela-login");
  mostrar("usuario-logado");

  if (elemento("nome-logado")) {
    elemento("nome-logado").textContent = usuario.nome;
  }

  if (usuario.papel === "professor") {
    mostrar("tela-professor");
    esconder("tela-aluno");
    atualizarOpcoes();
    trocarAba("notas");
  } else {
    mostrar("tela-aluno");
    esconder("tela-professor");

    if (elemento("saudacao-aluno")) {
      elemento("saudacao-aluno").textContent = `Olá, ${usuario.nome}!`;
    }

    mostrarNotasDoAluno();
    mostrarAtividadesDoAluno();
  }
}

function sair() {
  usuarioAtual = null;
  esconder("tela-aluno");
  esconder("tela-professor");
  esconder("usuario-logado");
  mostrar("tela-login");

  if (elemento("form-login")) {
    elemento("form-login").reset();
  }
}

function mostrarNotasDoAluno() {
  const area = elemento("notas-aluno");
  if (!area || !usuarioAtual) return;

  const notas = portal.notas.filter(n => n.alunoId === usuarioAtual.id);

  if (notas.length === 0) {
    area.innerHTML = "<p>Nenhuma nota cadastrada.</p>";
    return;
  }

  area.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Disciplina</th>
          <th>Avaliação</th>
          <th>Nota</th>
        </tr>
      </thead>
      <tbody>
        ${notas.map(n => `
          <tr>
            <td>${textoSeguro(n.disciplina)}</td>
            <td>${textoSeguro(n.avaliacao)}</td>
            <td>${textoSeguro(n.valor)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>`;
}

function mostrarAtividadesDoAluno() {
  const area = elemento("atividades-aluno");
  if (!area || !usuarioAtual) return;

  const atividades = portal.atividades.filter(
    a => a.turma === usuarioAtual.turma
  );

  if (atividades.length === 0) {
    area.innerHTML = "<p>Nenhuma prova ou trabalho cadastrado.</p>";
    return;
  }

  area.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Tipo</th>
          <th>Disciplina</th>
          <th>Data</th>
          <th>Descrição</th>
        </tr>
      </thead>
      <tbody>
        ${atividades.map(a => `
          <tr>
            <td>${textoSeguro(a.tipo)}</td>
            <td>${textoSeguro(a.disciplina)}</td>
            <td>${formatarData(a.data)}</td>
            <td>${textoSeguro(a.descricao)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>`;
}

function atualizarOpcoes() {
  const alunos = portal.usuarios.filter(u => u.papel === "aluno");

  
const turmas = [
  "1º|01-EMI ANC",
  "1º|02-EMI ANC",
  "1º|01-EMI IPI",
  "1º|02-EMI IPI",
  "1º|01-EMI RDC",
  "2º|01-EM MNC",
  "2º|01-EMI ANC",
  "2º|02-EMI ANC",
  "2º|01-EMI IPI",
  "2º|02-EMI IPI",
  "2º|01-EMI MSI",
  "3º|01-EMI ESP",
  "3º|01-EMI ANC",
  "3º|01-EMI IPI",
  "3º|02-EMI IPI",
  "3º|01-EMI MSI"
];


  const seletorAluno = elemento("nota-aluno");

  if (seletorAluno) {
    seletorAluno.innerHTML = alunos.map(a =>
      `<option value="${textoSeguro(a.id)}">${textoSeguro(a.nome)}</option>`
    ).join("");
  }

  ["selecionar-turma", "atividade-turma"].forEach(id => {
    const seletor = elemento(id);

    if (seletor) {
      const valorAtual = seletor.value;

      seletor.innerHTML = turmas.map(t =>
        `<option value="${textoSeguro(t)}">${textoSeguro(t)}</option>`
      ).join("");

      if (turmas.includes(valorAtual)) {
        seletor.value = valorAtual;
      }
    }
  });

  mostrarAlunosDaTurma();
  mostrarTabelaNotas();
  mostrarTabelaAtividades();
}

function adicionarNota(evento) {
  evento.preventDefault();

  const alunoId = elemento("nota-aluno")?.value;
  const disciplina = elemento("nota-disciplina")?.value.trim();
  const avaliacao = elemento("nota-avaliacao")?.value.trim();
  const valor = elemento("nota-valor")?.value;

  if (!alunoId || !disciplina || !avaliacao || valor === "") {
    elemento("mensagem-nota").textContent = "Preencha todos os campos.";
    return;
  }

  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero < 0 || numero > 10) {
    elemento("mensagem-nota").textContent = "Digite uma nota entre 0 e 10.";
    return;
  }

  portal.notas.push({
    alunoId,
    disciplina,
    avaliacao,
    valor: numero.toString()
  });

  salvarDados();
  elemento("form-nota").reset();
  elemento("mensagem-nota").textContent = "Nota cadastrada!";

  atualizarOpcoes();
}

function mostrarTabelaNotas() {
  const tabela = elemento("tabela-notas-professor");
  if (!tabela) return;

  tabela.innerHTML = `
    <thead>
      <tr>
        <th>Aluno</th>
        <th>Disciplina</th>
        <th>Avaliação</th>
        <th>Nota</th>
      </tr>
    </thead>
    <tbody>
      ${portal.notas.map(n => {
        const aluno = portal.usuarios.find(u => u.id === n.alunoId);

        return `
          <tr>
            <td>${textoSeguro(aluno?.nome || "Aluno")}</td>
            <td>${textoSeguro(n.disciplina)}</td>
            <td>${textoSeguro(n.avaliacao)}</td>
            <td>${textoSeguro(n.valor)}</td>
          </tr>`;
      }).join("")}
    </tbody>`;
}

function mostrarAlunosDaTurma() {
  const lista = elemento("lista-alunos-turma");
  const turma = elemento("selecionar-turma")?.value;

  if (!lista) return;

  const alunos = portal.usuarios.filter(
    u => u.papel === "aluno" && u.turma === turma
  );

  lista.innerHTML = alunos.length
    ? alunos.map(a => `<li>${textoSeguro(a.nome)}</li>`).join("")
    : "<li>Nenhum aluno nesta turma.</li>";
}

function adicionarAtividade(evento) {
  evento.preventDefault();

  const turma = elemento("atividade-turma")?.value;
  const disciplina = elemento("atividade-disciplina")?.value.trim();
  const tipo = elemento("atividade-tipo")?.value;
  const data = elemento("atividade-data")?.value;
  const descricao = elemento("atividade-descricao")?.value.trim();

  if (!turma || !disciplina || !tipo || !data || !descricao) {
    elemento("mensagem-atividade").textContent = "Preencha todos os campos.";
    return;
  }

  portal.atividades.push({
    turma,
    disciplina,
    tipo,
    data,
    descricao
  });

  salvarDados();
  elemento("form-atividade").reset();
  elemento("mensagem-atividade").textContent = "Atividade cadastrada!";

  atualizarOpcoes();
}

function mostrarTabelaAtividades() {
  const tabela = elemento("tabela-atividades-professor");
  if (!tabela) return;

  tabela.innerHTML = `
    <thead>
      <tr>
        <th>Turma</th>
        <th>Tipo</th>
        <th>Disciplina</th>
        <th>Data</th>
        <th>Descrição</th>
      </tr>
    </thead>
    <tbody>
      ${portal.atividades.map(a => `
        <tr>
          <td>${textoSeguro(a.turma)}</td>
          <td>${textoSeguro(a.tipo)}</td>
          <td>${textoSeguro(a.disciplina)}</td>
          <td>${formatarData(a.data)}</td>
          <td>${textoSeguro(a.descricao)}</td>
        </tr>
      `).join("")}
    </tbody>`;
}

function trocarAba(nomeAba) {
  ["notas", "turmas", "atividades"].forEach(nome => {
    const aba = elemento(`aba-${nome}`);

    if (aba) {
      aba.classList.toggle("oculto", nome !== nomeAba);
    }
  });

  document.querySelectorAll("[data-aba]").forEach(botao => {
    botao.classList.toggle("ativo", botao.dataset.aba === nomeAba);
  });
}

function formatarData(data) {
  if (!data) return "";

  const partes = data.split("-");

  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : textoSeguro(data);
}
