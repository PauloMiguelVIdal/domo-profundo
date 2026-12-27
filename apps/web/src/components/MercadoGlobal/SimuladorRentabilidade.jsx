// MercadoGlobal/SimuladorRentabilidade.jsx
import React, { useState, useMemo } from 'react';
import { AlertTriangle, Coins, Factory, Lightbulb, ShoppingCart } from 'lucide-react';
import { productsCatalog } from '../TablePrice';
import {
  ECONOMY_STATES, simulatePrice, currentPrice,
  calcularLucroRevenda, compararComprarVsProduzir,
} from './economyHelpers';

export function SimuladorRentabilidade({ ctx, produtoId }) {
  const { economiaSetores, getCategoryStorageUI, stock } = ctx;
  const [modo, setModo] = useState('revenda');
  const [qtd, setQtd] = useState(100);
  const [cenarioVenda, setCenarioVenda] = useState('aquecida');

  const produto = produtoId ? productsCatalog[produtoId] : null;

  const cenarios = useMemo(() => {
    if (!produto) return [];
    return ECONOMY_STATES.map(estado => ({
      estado,
      preco: simulatePrice(produtoId, estado, estado),
      atual: economiaSetores?.economiaGlobal === estado,
    }));
  }, [produtoId, economiaSetores]);

  const precoAtual = produto ? currentPrice(produtoId, economiaSetores) : 0;
  const precoVendaFuturo = produto ? simulatePrice(produtoId, cenarioVenda, cenarioVenda) : 0;
  const simulacao = produto
    ? calcularLucroRevenda({ qtd, precoCompra: precoAtual, precoVendaSimulado: precoVendaFuturo })
    : null;

  const comparacao = produto
    ? compararComprarVsProduzir(produtoId, qtd, economiaSetores)
    : null;

  const categoria = produto?.categoriaFisica;
  const storageUI = categoria ? getCategoryStorageUI(categoria) : null;
  const cabe = storageUI && produto?.slotSize > 0
    ? (storageUI.capMaxSlots - storageUI.usadoSlots) / produto.slotSize >= qtd
    : false;

  if (!produto) {
    return (
      <div style={{
        background: 'rgba(255,255,255,.03)', border: '1px dashed rgba(255,255,255,.1)',
        borderRadius: 14, padding: 24, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        color: 'rgba(255,255,255,.3)', fontSize: 12, textAlign: 'center',
      }}>
        Selecione um produto nas Oportunidades para simular.
      </div>
    );
  }

  return (
    <div style={{
      background: 'rgb(var(--brand-electric) / 0.06)', border: '1px solid rgb(var(--brand-electric) / 0.25)',
      borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column',
      gap: 10, overflow: 'auto', minHeight: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 22 }}>{produto.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {produto.nome}
          </div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)' }}>
            {produto.setor} · {produto.unidade}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        {[
          { id: 'revenda', label: 'Revenda', Icon: Coins },
          { id: 'comprar_vs_produzir', label: 'Comprar vs Produzir', Icon: Factory },
        ].map(m => (
          <button key={m.id} onClick={() => setModo(m.id)} style={{
            flex: 1, padding: '6px 10px', borderRadius: 8,
            background: modo === m.id ? 'rgb(var(--accent-kpi) / 0.25)' : 'rgba(255,255,255,.06)',
            color: modo === m.id ? 'rgb(var(--accent-kpi))' : 'rgba(255,255,255,.55)',
            border: '1px solid rgb(var(--accent-kpi) / 0.25)',
            fontSize: 11, fontWeight: 700, cursor: 'pointer',
          }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><m.Icon size={12} aria-hidden="true" />{m.label}</span></button>
        ))}
      </div>

      {modo === 'revenda' && simulacao && (
        <SimulacaoRevenda
          produto={produto}
          precoAtual={precoAtual}
          qtd={qtd} setQtd={setQtd}
          cenarioVenda={cenarioVenda} setCenarioVenda={setCenarioVenda}
          cenarios={cenarios}
          precoVendaFuturo={precoVendaFuturo}
          simulacao={simulacao}
          cabe={cabe}
          stock={stock}
        />
      )}

      {modo === 'comprar_vs_produzir' && comparacao && (
        <ComparacaoProducao comparacao={comparacao} qtd={qtd} setQtd={setQtd} />
      )}
    </div>
  );
}

function SimulacaoRevenda({ produto, precoAtual, qtd, setQtd, cenarioVenda, setCenarioVenda,
  cenarios, precoVendaFuturo, simulacao, cabe, stock }) {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Campo label="Quantidade">
          <input type="number" value={qtd}
            onChange={e => setQtd(Math.max(1, +e.target.value || 1))}
            style={inputStyle} />
        </Campo>
        <Campo label="Preço compra">
          <div style={{ ...inputStyle, fontVariantNumeric: 'tabular-nums' }}>R$ {precoAtual.toLocaleString('pt-BR')}</div>
        </Campo>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Campo label="Cenário futuro">
          <select value={cenarioVenda} onChange={e => setCenarioVenda(e.target.value)} style={inputStyle}>
            {ECONOMY_STATES.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </Campo>
        <Campo label="Preço venda simulado">
          <div style={inputStyle}>R$ {precoVendaFuturo.toLocaleString('pt-BR')}</div>
        </Campo>
      </div>

      <div>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,.35)', marginBottom: 4, textTransform: 'uppercase' }}>
          Preço em cada cenário
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {cenarios.map(c => (
            <div key={c.estado} style={{
              flex: 1, padding: '4px 6px', borderRadius: 6,
              background: c.atual ? 'rgb(var(--accent-kpi) / 0.2)' : 'rgba(255,255,255,.05)',
              border: `1px solid ${c.atual ? 'rgb(var(--accent-kpi) / 0.5)' : 'rgba(255,255,255,.1)'}`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)' }}>{c.estado.slice(0, 3)}</div>
              <div style={{ fontSize: 10, fontWeight: 700 }}>{Math.round(c.preco / 1000)}K</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        background: simulacao.lucro >= 0 ? 'rgb(var(--money-positive) / 0.1)' : 'rgb(var(--money-negative) / 0.1)',
        border: `1px solid ${simulacao.lucro >= 0 ? 'rgb(var(--money-positive) / 0.4)' : 'rgb(var(--money-negative) / 0.4)'}`,
        borderRadius: 10, padding: 12,
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          <Info label="Custo" value={`R$ ${simulacao.custo.toLocaleString('pt-BR')}`} cor="rgb(var(--money-negative-soft))" />
          <Info label="Receita" value={`R$ ${simulacao.receita.toLocaleString('pt-BR')}`} cor="rgb(var(--signal-info))" />
          <Info
            label="Lucro"
            value={`R$ ${simulacao.lucro.toLocaleString('pt-BR')}`}
            cor={simulacao.lucro >= 0 ? 'rgb(var(--money-positive))' : 'rgb(var(--money-negative))'}
          />
        </div>
        <div style={{ fontSize: 10, textAlign: 'center', marginTop: 6, color: 'rgba(255,255,255,.5)' }}>
          Margem: <strong style={{ color: simulacao.lucro >= 0 ? 'rgb(var(--money-positive))' : 'rgb(var(--money-negative))' }}>
            {simulacao.margem.toFixed(1)}%
          </strong>
        </div>
      </div>

      {!cabe && (
        <div style={{
          background: 'rgb(var(--money-negative) / 0.1)', border: '1px solid rgb(var(--money-negative) / 0.3)',
          borderRadius: 8, padding: '6px 10px', fontSize: 10, color: 'rgb(var(--money-negative-soft))',
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><AlertTriangle size={12} aria-hidden="true" />Estoque insuficiente para {qtd} {produto.unidade}</span>
        </div>
      )}
      {stock[produto.id] && (
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)', textAlign: 'center' }}>
          Já tem {stock[produto.id]} em estoque
        </div>
      )}
    </>
  );
}

function ComparacaoProducao({ comparacao, qtd, setQtd }) {
  const { comprar, produzir } = comparacao;
  return (
    <>
      <Campo label="Quantidade">
        <input type="number" value={qtd}
          onChange={e => setQtd(Math.max(1, +e.target.value || 1))}
          style={inputStyle} />
      </Campo>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div style={{
          background: 'rgb(var(--signal-info) / 0.08)', border: '1px solid rgb(var(--signal-info) / 0.3)',
          borderRadius: 10, padding: 10,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'rgb(var(--signal-info))', marginBottom: 6 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><ShoppingCart size={12} aria-hidden="true" />COMPRAR</span>
          </div>
          <Info label="Custo total" value={`R$ ${comprar.custo.toLocaleString('pt-BR')}`} cor="rgb(var(--signal-info))" />
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)', marginTop: 4 }}>
            Entrega em {comprar.tempoDias} dias
          </div>
        </div>

        <div style={{
          background: 'rgb(var(--accent-kpi) / 0.08)', border: '1px solid rgb(var(--accent-kpi) / 0.3)',
          borderRadius: 10, padding: 10,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'rgb(var(--accent-kpi))', marginBottom: 6 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Factory size={12} aria-hidden="true" />PRODUZIR</span>
          </div>
          {produzir ? (
            <>
              <Info label="Custo insumos" value={`R$ ${produzir.custo.toLocaleString('pt-BR')}`} cor="rgb(var(--accent-kpi))" />
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)', marginTop: 4 }}>
                {produzir.runsNecessarios}× "{produzir.edificio}" · ~{produzir.tempoDias} dias
              </div>
            </>
          ) : (
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,.3)' }}>
              Sem fórmula de produção
            </div>
          )}
        </div>
      </div>

      {produzir && (
        <div style={{
          background: comprar.custo < produzir.custo
            ? 'rgb(var(--signal-info) / 0.12)' : 'rgb(var(--accent-kpi) / 0.12)',
          border: '1px solid rgba(255,255,255,.1)',
          borderRadius: 10, padding: '8px 10px', fontSize: 11, textAlign: 'center',
        }}>
          {comprar.custo < produzir.custo ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Lightbulb size={12} aria-hidden="true" /><span><strong>Comprar</strong> é {(produzir.custo - comprar.custo).toLocaleString('pt-BR')} R$ mais barato</span></span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Lightbulb size={12} aria-hidden="true" /><span><strong>Produzir</strong> é {(comprar.custo - produzir.custo).toLocaleString('pt-BR')} R$ mais barato</span></span>
          )}
        </div>
      )}
    </>
  );
}

const inputStyle = {
  width: '100%', padding: '6px 10px', borderRadius: 6,
  background: 'rgba(0,0,0,.3)', border: '1px solid rgba(255,255,255,.15)',
  color: 'rgb(var(--text-primary))', fontSize: 12, fontWeight: 600, outline: 'none',
};

function Campo({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)', marginBottom: 3, textTransform: 'uppercase' }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function Info({ label, value, cor }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)' }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: cor }}>{value}</div>
    </div>
  );
}