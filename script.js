// -Dados
let consultas = [];
let editandoId = null; // guarda o id da consulta que está sendo editada (null = nova consulta)
let mensagemModelo = "Olá, [nome]! Sua consulta na Casa Rosa de [especialidade] é dia [data] às [hora].";

// essa função lê o arquivo dados com fetch (async/await)
async function carregarDados() {
  try {
    let resposta = await fetch("dados.json");
    let dados = await resposta.json();
    consultas = dados.consultas;
    mensagemModelo = dados.mensagem;
  } catch (erro) {
    console.log("Não foi possível ler o dados.json:", erro);
  }
  mostrarAgenda();
}

carregarDados();

// -funções de ajuda
function pegar(id) {
  return document.getElementById(id);
}

// transforma data no padrão brasileiro
function formatarData(data) {
  let partes = data.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function buscarConsulta(id) {
  for (let i = 0; i < consultas.length; i++) {
    if (consultas[i].id === id) {
      return consultas[i];
    }
  }
}

// consulta agendada ou reagendada ocupa o horário
function ocupaHorario(status) {
  return status === "Agendada" || status === "Reagendada";
}

// nome da classe do CSS: "Concluída" vira "concluida"
function classeStatus(status) {
  return status.toLowerCase().replace("í", "i");
}

// Login e sair do sistema
function entrar() {
  let usuario = pegar("usuario").value;
  let senha = pegar("senha").value;

  if (usuario === "maria" && senha === "123456") {
    pegar("login").style.display = "none";
    pegar("sistema").style.display = "block";
    pegar("erro-login").innerHTML = "";
    mostrarPagina("agenda");
  } else {
    pegar("erro-login").innerHTML = "Usuário ou senha incorretos.";
  }
}

function sair() {
  pegar("sistema").style.display = "none";
  pegar("login").style.display = "block";
  pegar("usuario").value = "";
  pegar("senha").value = "";
}

// mudar de paginaa
function mostrarPagina(nome) {
  pegar("pagina-agenda").style.display = "none";
  pegar("pagina-lembretes").style.display = "none";

  pegar("pagina-" + nome).style.display = "block";

  if (nome === "agenda") {
    mostrarAgenda();
  }
  if (nome === "lembretes") {
    mostrarLembretes();
  }
}

// agenda
function mostrarAgenda() {
  let filtro = pegar("filtro-status").value;
  let html = "";

  // coloca em ordem de data e hora
  consultas.sort(function (a, b) {
    if (a.data + a.hora > b.data + b.hora) {
      return 1;
    }
    return -1;
  });

  // filtro
  for (let i = 0; i < consultas.length; i++) {
    let c = consultas[i];

    if (filtro === "" || filtro === c.status) {
      html += "<tr>";
      html += "<td>" + formatarData(c.data) + "</td>";
      html += "<td>" + c.hora + "</td>";
      html += "<td>" + c.nome + "</td>";
      html += "<td>" + c.telefone + "</td>";
      html += "<td>" + c.especialidade + "</td>";
      html += "<td class='" + classeStatus(c.status) + "'>" + c.status + "</td>";
      html += "<td>";
      html += "<button onclick='editarConsulta(" + c.id + ")'>Editar</button> ";
      html += "<button onclick='excluirConsulta(" + c.id + ")'>Excluir</button>";
      html += "</td>";
      html += "</tr>";
    }
  }

  if (html === "") {
    html = "<tr><td colspan='7'>Nenhuma consulta encontrada.</td></tr>";
  }

  pegar("tabela-agenda").innerHTML = html;
}

function excluirConsulta(id) {
  if (confirm("Deseja excluir esta consulta?")) {
    consultas = consultas.filter(c => c.id !== id);
    if (editandoId === id) {
      limparFormulario();
    }
    mostrarAgenda();
  }
}

// formulário (nova consulta e editar consulta)
function salvarConsulta() {
  let nome = pegar("nome").value;
  let telefone = pegar("telefone").value;
  let especialidade = pegar("especialidade").value;
  let status = pegar("status").value;
  let data = pegar("data").value;
  let hora = pegar("hora").value;
  let obs = pegar("obs").value;

  if (nome === "" || telefone === "" || data === "" || hora === "") {
    pegar("erro-form").innerHTML = "Preencha nome, telefone, data e hora.";
    return;
  }

  // não deixa dois atendimentos no mesmo dia e hora (ignora a própria consulta)
  if (ocupaHorario(status)) {
    for (let i = 0; i < consultas.length; i++) {
      let c = consultas[i];
      if (c.id !== editandoId && c.data === data && c.hora === hora && ocupaHorario(c.status)) {
        pegar("erro-form").innerHTML = "Este horário já está ocupado.";
        return;
      }
    }
  }

  if (editandoId === null) {
    // nova consulta
    let nova = {
      id: Date.now(),
      nome: nome,
      telefone: telefone,
      especialidade: especialidade,
      data: data,
      hora: hora,
      obs: obs,
      status: status
    };
    consultas.push(nova);
  } else {
    // editar consulta que já existe
    let c = buscarConsulta(editandoId);
    c.nome = nome;
    c.telefone = telefone;
    c.especialidade = especialidade;
    c.data = data;
    c.hora = hora;
    c.obs = obs;
    c.status = status;
  }

  limparFormulario();
  mostrarAgenda();
}

// coloca os dados da consulta no formulário para editar
function editarConsulta(id) {
  let c = buscarConsulta(id);
  editandoId = id;

  pegar("nome").value = c.nome;
  pegar("telefone").value = c.telefone;
  pegar("especialidade").value = c.especialidade;
  pegar("status").value = c.status;
  pegar("data").value = c.data;
  pegar("hora").value = c.hora;
  pegar("obs").value = c.obs;

  pegar("titulo-form").innerHTML = "Editar consulta";
  pegar("btn-salvar").innerHTML = "Salvar alterações";
  pegar("btn-cancelar-edicao").style.display = "inline-block";
  pegar("erro-form").innerHTML = "";

  window.scrollTo(0, 0); // volta para o topo, onde está o formulário
}

// deixa o formulário vazio, pronto para uma nova consulta
function limparFormulario() {
  editandoId = null;

  pegar("nome").value = "";
  pegar("telefone").value = "";
  pegar("especialidade").selectedIndex = 0;
  pegar("status").value = "Agendada";
  pegar("data").value = "";
  pegar("hora").value = "";
  pegar("obs").value = "";

  pegar("titulo-form").innerHTML = "Nova consulta";
  pegar("btn-salvar").innerHTML = "Salvar consulta";
  pegar("btn-cancelar-edicao").style.display = "none";
  pegar("erro-form").innerHTML = "";
}

// lembretes 
function mostrarLembretes() {
  let html = "";

  for (let i = 0; i < consultas.length; i++) {
    let c = consultas[i];

    if (ocupaHorario(c.status)) {
      html += "<tr>";
      html += "<td>" + c.nome + "</td>";
      html += "<td>" + c.especialidade + " - " + formatarData(c.data) + " às " + c.hora + "</td>";
      html += "<td><button onclick='enviarLembrete(" + c.id + ")'>Enviar lembrete</button></td>";
      html += "</tr>";
    }
  }

  if (html === "") {
    html = "<tr><td colspan='3'>Nenhuma consulta agendada ou reagendada.</td></tr>";
  }

  pegar("tabela-lembretes").innerHTML = html;
  pegar("mensagem").innerHTML = "A mensagem aparece aqui.";
}

function enviarLembrete(id) {
  let c = buscarConsulta(id);

  let texto = mensagemModelo;
  texto = texto.replace("[nome]", c.nome);
  texto = texto.replace("[especialidade]", c.especialidade);
  texto = texto.replace("[data]", formatarData(c.data));
  texto = texto.replace("[hora]", c.hora);

  // deixa só os numeros do telefone e coloca o 55 (Brasil) se faltar
  let numero = c.telefone.replace(/\D/g, "");
  if (numero.indexOf("55") !== 0) {
    numero = "55" + numero;
  }

  // link do Zap com a mensagem pronta
  let link = "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);

  let html = "<b>Mensagem para " + c.telefone + ":</b><br>" + texto;
  html += "<br><br><a href='" + link + "' target='_blank'>Abrir no WhatsApp</a>";

  pegar("mensagem").innerHTML = html;
}
