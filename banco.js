/* Liga o site ao Firebase (Auth + Firestore) usando as mesmas chamadas que o index.html já fazia. */
window.bancoFirebase = function(cfg){
  const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
  const db = app.firestore(), auth = app.auth(), agora = () => new Date().toISOString();
  const id = (...p) => p.map(x => encodeURIComponent(String(x == null ? '' : x))).join('_');
  const chave = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const ids = {
    escala_publicada: r => id(r.culto_data, r.culto_horario, r.funcao),
    escala_ajustes: r => id(r.culto_data, r.culto_horario),
    aniversariantes: r => id(chave(r.nome), r.dia, r.mes)
  };
  const ler = async q => (await q.get()).docs.map(d => ({...d.data(), id: d.id}));
  async function lote(itens, fn){
    for (let i = 0; i < itens.length; i += 400){ const b = db.batch(); itens.slice(i, i + 400).forEach(x => fn(b, x)); await b.commit(); }
  }
  // indisponibilidades: um documento por pessoa e mês; o site enxerga uma linha por pessoa
  function porPessoa(docs){
    const m = new Map();
    docs.sort((a, b) => String(a.respondido_em).localeCompare(String(b.respondido_em))).forEach(d => {
      const r = m.get(d.nome_chave) || {nome_chave: d.nome_chave, datas: [], meses: []};
      Object.assign(r, {nome: d.nome, equipe: d.equipe, respondido_em: d.respondido_em});
      r.datas.push(...(d.datas || [])); r.meses.push(d.mes); m.set(d.nome_chave, r);
    });
    return [...m.values()].map(r => ({...r, datas: r.datas.sort()})).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  function from(tabela){
    let op = 'select', dados, ordem, max; const filtros = [];
    const disp = tabela === 'disponibilidades', col = db.collection(disp ? 'respostas' : tabela);
    const passa = r => filtros.every(([c, o, v]) => o === 'eq' ? String(r[c]) === String(v) : o === 'neq' ? String(r[c]) !== String(v) : o === 'gte' ? r[c] >= v : r[c] <= v);
    async function buscar(){
      const e = filtros.find(f => f[1] === 'eq');
      // um filtro só no servidor (não exige índice); o resto é filtrado aqui
      return (await ler(e && e[0] !== 'id' ? col.where(e[0], '==', e[2]) : col)).filter(passa);
    }
    async function executar(){
      if (op === 'insert'){
        const linhas = [].concat(dados).map(r => ({criado_em: agora(), ...(tabela === 'trocas' ? {status: 'pendente'} : {}), ...r}));
        if (tabela === 'aniversariantes' && (await col.doc(ids[tabela](linhas[0])).get()).exists) return {error: {code: '23505'}};
        await lote(linhas, (b, r) => b.set(ids[tabela] ? col.doc(ids[tabela](r)) : col.doc(), r));
        return {data: linhas};
      }
      if (op === 'upsert'){ await col.doc(ids[tabela](dados)).set(dados); return {data: [dados]}; }
      if (op === 'delete'){
        if (!disp && filtros.length === 1 && filtros[0][0] === 'id') await col.doc(filtros[0][2]).delete();
        else await lote(await buscar(), (b, r) => b.delete(col.doc(r.id)));
        return {data: []};
      }
      if (op === 'update'){
        const alvo = await buscar();
        if (disp){
          const fica = new Set([...(dados.meses || []), ...(dados.datas || []).map(d => d.slice(0, 7))]);
          await lote(alvo.filter(r => !fica.has(r.mes)), (b, r) => b.delete(col.doc(r.id)));
        } else if (filtros[0] && filtros[0][0] === 'id'){
          await col.doc(filtros[0][2]).update(dados); return {data: [dados]};
        } else await lote(alvo, (b, r) => b.update(col.doc(r.id), dados));
        return {data: alvo};
      }
      let linhas = await buscar();
      if (disp) linhas = porPessoa(linhas);
      if (ordem) linhas.sort((a, b) => String(a[ordem.c]).localeCompare(String(b[ordem.c]), 'pt-BR') * (ordem.asc ? 1 : -1));
      return {data: max ? linhas.slice(0, max) : linhas};
    }
    const q = {
      select: () => q, order: (c, o) => (ordem = {c, asc: !o || o.ascending !== false}, q), limit: n => (max = n, q),
      insert: d => (op = 'insert', dados = d, q), upsert: d => (op = 'upsert', dados = d, q),
      update: d => (op = 'update', dados = d, q), delete: () => (op = 'delete', q),
      then: (ok, falha) => executar().then(r => ({error: null, ...r}), e => ({data: null, error: e})).then(ok, falha)
    };
    ['eq', 'neq', 'gte', 'lte'].forEach(o => q[o] = (c, v) => (filtros.push([c, o, v]), q));
    return q;
  }
  async function rpc(nome, a){
    try {
      if (nome === 'lista_formulario') return {data: await ler(db.collection('nomes')), error: null};
      const nome_chave = chave(a.p_nome), b = db.batch();
      b.set(db.collection('respostas').doc(id(a.p_mes, nome_chave)), {nome_chave, nome: a.p_nome, equipe: a.p_equipe, mes: a.p_mes, datas: a.p_datas, respondido_em: agora()});
      b.set(db.collection('nomes').doc(id(nome_chave)), {nome: a.p_nome, equipe: a.p_equipe});
      await b.commit();
      return {data: null, error: null};
    } catch(e){ return {data: null, error: e}; }
  }
  // usado só pelo importar.html (líder logado)
  async function importar(t){
    const iso = v => v ? new Date(v).toISOString() : null, total = {};
    const grava = async (colecao, linhas, idDe) => { await lote(linhas, (b, r) => b.set(db.collection(colecao).doc(idDe(r)), r)); total[colecao] = linhas.length; };
    for (const n of ['trocas', 'pedidos_oracao', 'aniversariantes', 'escala_publicada', 'escala_ajustes']){
      const linhas = (t[n] || []).map(({id: antigo, ...r}) => {
        ['criado_em', 'resolvido_em', 'atualizado_em', 'publicado_em'].forEach(c => { if (r[c]) r[c] = iso(r[c]); });
        return {...r, _antigo: antigo};
      });
      await lote(linhas, (b, {_antigo, ...r}) => b.set(db.collection(n).doc(ids[n] ? ids[n](r) : 'sb' + _antigo), r));
      total[n] = linhas.length;
    }
    const resp = [], nomes = [];
    (t.disponibilidades || []).forEach(d => {
      const datas = d.datas || [], k = chave(d.nome);
      nomes.push({nome: d.nome, equipe: d.equipe || ''});
      new Set([...(d.meses || []), ...datas.map(x => x.slice(0, 7))]).forEach(mes => resp.push({nome_chave: k, nome: d.nome, equipe: d.equipe || '', mes,
        datas: datas.filter(x => x.startsWith(mes)), respondido_em: iso(d.respondido_em) || agora()}));
    });
    await grava('respostas', resp, r => id(r.mes, r.nome_chave));
    await grava('nomes', nomes, r => id(chave(r.nome)));
    return total;
  }
  const falhou = e => ({error: e});
  return {
    from, rpc, importar,
    auth: {
      signInWithPassword: ({email, password}) => auth.signInWithEmailAndPassword(email, password).then(() => ({error: null}), falhou),
      signOut: () => auth.signOut(),
      onAuthStateChange: cb => auth.onAuthStateChanged(u => cb('AUTH', u ? {user: {email: u.email}} : null))
    }
  };
};
