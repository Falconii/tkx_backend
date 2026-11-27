/*
  Senha temporaria ALEATORIA (uma por usuario, nunca igual a outra).
  - crypto.randomInt: aleatoriedade criptografica (nada de Math.random).
  - alfabeto sem caracteres ambiguos (sem 0/O, 1/l/I) para ser digitada sem erro.
  - garante ao menos 1 maiuscula, 1 minuscula e 1 numero.
*/
const crypto = require("crypto");

const MAIUSCULAS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const MINUSCULAS = "abcdefghijkmnpqrstuvwxyz";
const NUMEROS = "23456789";
const TODOS = MAIUSCULAS + MINUSCULAS + NUMEROS;

function sorteia(alfabeto) {
  return alfabeto[crypto.randomInt(alfabeto.length)];
}

function gerarSenhaTemporaria(tamanho = 10) {
  if (tamanho < 8) throw new Error("Senha temporaria precisa de pelo menos 8 caracteres.");
  const letras = [sorteia(MAIUSCULAS), sorteia(MINUSCULAS), sorteia(NUMEROS)];
  while (letras.length < tamanho) letras.push(sorteia(TODOS));
  for (let i = letras.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [letras[i], letras[j]] = [letras[j], letras[i]];
  }
  return letras.join("");
}

module.exports = { gerarSenhaTemporaria };
