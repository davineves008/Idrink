export async function buscarCep(valor: string) {
  const cep = valor.replace(/\D/g, "");
  if (cep.length !== 8) return null;

  try {
    const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const d = await r.json();
    if (!d.erro) return { rua: d.logradouro, bairro: d.bairro, cidade: d.localidade };
  } catch {}

  try {
    const r = await fetch(`https://brasilapi.com.br/api/cep/v2/${cep}`);
    if (r.ok) {
      const d = await r.json();
      return { rua: d.street, bairro: d.neighborhood, cidade: d.city };
    }
  } catch {}

  return null;
}