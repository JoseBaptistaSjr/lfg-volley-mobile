// Fuso fixo para que os testes de formatação de data sejam determinísticos
module.exports = async () => {
  process.env.TZ = 'America/Sao_Paulo';
};
