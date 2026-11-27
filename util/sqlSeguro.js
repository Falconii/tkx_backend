/*
  SQL SEGURO — etiqueta de template para o SQL escrito como texto na camada de dados.

    sql`... where id = ${id} and nome = '${nome}' `

  Produz o MESMO texto que o template original produziria para dados normais, mas:
   - dentro de aspas ('...'): o valor tem as aspas simples dobradas ('' ) e caracteres de controle removidos,
     entao nao ha como "fechar" o texto e injetar comandos;
   - fora de aspas: so entram numeros (ou texto que seja UM numero). Qualquer outra coisa
     (ex.: "1 OR 1=1", "1; DROP TABLE x") e recusada com erro, e a consulta nao chega ao banco;
   - null/undefined viram NULL; booleanos viram true/false;
   - raw(...) marca um pedaco de SQL que o proprio codigo montou (where, orderby, paginacao):
     ele ja foi construido por templates sql`` (ou constantes), entao entra como esta.
  Para novos codigos prefira parametros ($1, $2) do pg-promise; esta etiqueta existe para fechar,
  sem mudar o comportamento, as centenas de consultas ja escritas como texto.
*/
class SqlRaw {
  constructor(texto) {
    this.texto = String(texto ?? "");
  }
  toString() {
    return this.texto;
  }
}

const raw = (texto) => (texto instanceof SqlRaw ? texto : new SqlRaw(texto));

class ErroSql extends Error {
  constructor(message) {
    super(message);
    this.name = "ErroSql";
  }
}

const NUMERO = /^-?\d+(\.\d+)?$/;

function dentroDeAspas(textoAteAqui) {
  let abertas = 0;
  for (let i = 0; i < textoAteAqui.length; i++) if (textoAteAqui.charCodeAt(i) === 39) abertas++;
  return abertas % 2 === 1;
}

function literal(v) {
  // sem caracteres de controle (exceto tab/quebra de linha) e com aspas dobradas
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/'/g, "''");
}

function numero(v) {
  if (typeof v === "number" || typeof v === "bigint") {
    if (typeof v === "number" && !Number.isFinite(v)) throw new ErroSql("Valor numérico inválido na consulta.");
    return String(v);
  }
  if (typeof v === "string" && NUMERO.test(v.trim())) return v.trim();
  throw new ErroSql("Valor inválido na consulta: era esperado um número.");
}

function sql(strings, ...valores) {
  let saida = strings[0];
  for (let i = 0; i < valores.length; i++) {
    const v = valores[i];
    if (v instanceof SqlRaw) {
      saida += v.texto;
    } else if (dentroDeAspas(saida)) {
      saida += literal(v instanceof Date ? v.toISOString() : v); // mesmo texto de antes (null -> "null"), com aspas dobradas
    } else if (v === null || v === undefined) {
      saida += "null";
    } else if (typeof v === "boolean") {
      saida += v ? "true" : "false";
    } else {
      saida += numero(v);
    }
    saida += strings[i + 1];
  }
  return saida;
}

module.exports = { sql, raw, SqlRaw, ErroSql };
