// src/App.js - PAINEL DO ADMINISTRADOR (Versão com Dashboard Financeiro)

import React, { useState, useEffect } from 'react';
import axios from 'axios';
// NOVO: Importar componentes do Recharts para o gráfico
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './App.css';


// --- NOVO: Componente para o Dashboard Financeiro ---
function FinanceiroManager() {
  const [relatorio, setRelatorio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Estados para os filtros de data
  const [dataInicio, setDataInicio] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  const [dataFim, setDataFim] = useState(() => new Date().toISOString().split('T')[0]);

  // Função para buscar o relatório da API com base nas datas
  const buscarRelatorio = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:3001/api/admin/relatorio-financeiro`, {
        params: {
          data_inicio: dataInicio,
          data_fim: dataFim
        }
      });
      setRelatorio(response.data);
    } catch (err) {
      setError("Não foi possível carregar o relatório financeiro.");
      console.error("Erro ao buscar relatório:", err);
    } finally {
      setLoading(false);
    }
  };

  // Busca o relatório quando as datas mudam
  useEffect(() => {
    buscarRelatorio();
  }, [dataInicio, dataFim]);

  if (loading) return <p>A gerar relatório...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      {/* Filtros de Período */}
      <div className="form-container">
        <h3>Filtrar por Período</h3>
        <div className="filtro-periodo">
          <div>
            <label>Data de Início</label>
            <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
          </div>
          <div>
            <label>Data de Fim</label>
            <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Cartões de Resumo */}
      {relatorio && (
        <>
          <div className="cards-resumo">
            <div className="card">
              <h4>Faturamento Total</h4>
              <p>R$ {parseFloat(relatorio.faturamento_total).toFixed(2)}</p>
            </div>
            <div className="card">
              <h4>Vendas Realizadas</h4>
              <p>{relatorio.total_vendas}</p>
            </div>
            <div className="card">
              <h4>Cadastros Manuais</h4>
              <p>{relatorio.cadastros_manuais}</p>
            </div>
          </div>

          {/* Gráfico de Vendas */}
          <div className="grafico-container">
            <h3>Vendas por Plano</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={relatorio.vendas_por_plano}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome_plano" />
                <YAxis />
                <Tooltip formatter={(value) => `R$ ${parseFloat(value).toFixed(2)}`} />
                <Legend />
                <Bar dataKey="total_valor" fill="#8884d8" name="Valor Vendido (R$)" />
                <Bar dataKey="quantidade_vendida" fill="#82ca9d" name="Quantidade" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}


// --- Componente para Gerir os Clientes (Casais) ---
function ClientesManager() {
  const [casais, setCasais] = useState([]);
  const [planos, setPlanos] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [novoCliente, setNovoCliente] = useState({
    nome_completo: '',
    email: '',
    senha: '',
    plano_id: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resCasais, resPlanos] = await Promise.all([
        axios.get('http://localhost:3001/api/admin/casais'),
        axios.get('http://localhost:3001/api/admin/planos')
      ]);
      setCasais(resCasais.data);
      setPlanos(resPlanos.data);
    } catch (err) {
      setError("Não foi possível carregar os dados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePlanoChange = async (casalId, novoPlanoId) => {
    try {
      await axios.put(`http://localhost:3001/api/admin/casais/${casalId}/plano`, { plano_id: novoPlanoId });
      fetchData();
    } catch (err) {
      alert('Erro ao atualizar o plano do cliente.');
    }
  };
  
  const handleNovoClienteChange = (e) => {
    const { name, value } = e.target;
    setNovoCliente(prev => ({ ...prev, [name]: value }));
  };

  const handleNovoClienteSubmit = async (e) => {
    e.preventDefault();
    if (!novoCliente.nome_completo || !novoCliente.email || !novoCliente.senha) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }
    try {
      await axios.post('http://localhost:3001/api/admin/casais', novoCliente);
      alert('Cliente criado com sucesso!');
      setNovoCliente({ nome_completo: '', email: '', senha: '', plano_id: '' });
      fetchData();
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Erro ao criar cliente.';
      alert(errorMessage);
    }
  };


  if (loading) return <p>A carregar clientes e planos...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <div className="form-container">
        <h3>Adicionar Novo Cliente</h3>
        <form onSubmit={handleNovoClienteSubmit}>
          <input name="nome_completo" value={novoCliente.nome_completo} onChange={handleNovoClienteChange} placeholder="Nome Completo do Casal" required />
          <input name="email" type="email" value={novoCliente.email} onChange={handleNovoClienteChange} placeholder="Email" required />
          <input name="senha" type="password" value={novoCliente.senha} onChange={handleNovoClienteChange} placeholder="Senha Provisória" required />
          <select name="plano_id" value={novoCliente.plano_id} onChange={handleNovoClienteChange}>
            <option value="">Sem Plano</option>
            {planos.map(plano => (
              <option key={plano.id} value={plano.id}>{plano.nome_plano}</option>
            ))}
          </select>
          <div className="form-buttons">
            <button type="submit">Registar Cliente</button>
          </div>
        </form>
      </div>

      <h3>Todos os Clientes</h3>
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome do Casal</th>
            <th>Email</th>
            <th>Plano Atual</th>
            <th>Data de Registo</th>
          </tr>
        </thead>
        <tbody>
          {casais.map(casal => (
            <tr key={casal.id}>
              <td>{casal.id}</td>
              <td>{casal.nome_completo}</td>
              <td>{casal.email}</td>
              <td>
                <select 
                  value={casal.plano_id || 'nenhum'} 
                  onChange={(e) => handlePlanoChange(casal.id, e.target.value)}
                >
                  <option value="nenhum">Sem Plano</option>
                  {planos.map(plano => (
                    <option key={plano.id} value={plano.id}>{plano.nome_plano}</option>
                  ))}
                </select>
              </td>
              <td>{new Date(casal.data_criacao).toLocaleDateString('pt-BR')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Componente para Gerir os Planos (sem alterações) ---
function PlanosManager() {
  const [planos, setPlanos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ nome_plano: '', descricao: '', preco: '', preco_promocional: '', ativo: true });
  const [editId, setEditId] = useState(null);

  const buscarPlanos = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3001/api/admin/planos');
      setPlanos(response.data);
    } catch (err) {
      setError("Não foi possível carregar os planos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buscarPlanos();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSend = {
        ...formData,
        ativo: formData.ativo ? 1 : 0,
        preco_promocional: formData.preco_promocional || null
    };

    try {
      if (editId) {
        await axios.put(`http://localhost:3001/api/admin/planos/${editId}`, dataToSend);
      } else {
        await axios.post('http://localhost:3001/api/admin/planos', dataToSend);
      }
      resetForm();
      buscarPlanos();
    } catch (err) {
      alert('Erro ao guardar o plano.');
    }
  };

  const handleEdit = (plano) => {
    setEditId(plano.id);
    setFormData({
      nome_plano: plano.nome_plano,
      descricao: plano.descricao,
      preco: plano.preco,
      preco_promocional: plano.preco_promocional || '',
      ativo: plano.ativo
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem a certeza que deseja apagar este plano?')) {
      try {
        await axios.delete(`http://localhost:3001/api/admin/planos/${id}`);
        buscarPlanos();
      } catch (err) {
        alert('Erro ao apagar o plano.');
      }
    }
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({ nome_plano: '', descricao: '', preco: '', preco_promocional: '', ativo: true });
  };

  if (loading) return <p>A carregar planos...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <div className="form-container">
        <h3>{editId ? 'Editar Plano' : 'Adicionar Novo Plano'}</h3>
        <form onSubmit={handleSubmit}>
          <input name="nome_plano" value={formData.nome_plano} onChange={handleInputChange} placeholder="Nome do Plano" required />
          <textarea name="descricao" value={formData.descricao} onChange={handleInputChange} placeholder="Descrição"></textarea>
          <input name="preco" type="number" step="0.01" value={formData.preco} onChange={handleInputChange} placeholder="Preço (ex: 299.90)" required />
          <input name="preco_promocional" type="number" step="0.01" value={formData.preco_promocional} onChange={handleInputChange} placeholder="Preço Promocional (opcional)" />
          <label className="checkbox-label">
            <input name="ativo" type="checkbox" checked={formData.ativo} onChange={handleInputChange} />
            Plano Ativo
          </label>
          <div className="form-buttons">
            <button type="submit">{editId ? 'Atualizar Plano' : 'Criar Plano'}</button>
            {editId && <button type="button" onClick={resetForm}>Cancelar Edição</button>}
          </div>
        </form>
      </div>
      <h3>Planos Existentes</h3>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Preço</th>
            <th>Preço Promocional</th>
            <th>Ativo</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {planos.map(plano => (
            <tr key={plano.id}>
              <td>{plano.nome_plano}</td>
              <td>R$ {parseFloat(plano.preco).toFixed(2)}</td>
              <td>{plano.preco_promocional ? `R$ ${parseFloat(plano.preco_promocional).toFixed(2)}` : '-'}</td>
              <td>{plano.ativo ? 'Sim' : 'Não'}</td>
              <td className="actions">
                <button onClick={() => handleEdit(plano)}>Editar</button>
                <button onClick={() => handleDelete(plano.id)}>Apagar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


// --- Componente do Painel de Admin (agora com abas) ---
function PainelAdmin({ onLogout }) {
  const [view, setView] = useState('clientes'); // 'clientes', 'planos' ou 'financeiro'

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1>Painel do Administrador</h1>
        <button onClick={onLogout} className="logout-button">Sair</button>
      </header>
      <nav className="admin-nav">
        <button onClick={() => setView('clientes')} className={view === 'clientes' ? 'active' : ''}>Clientes</button>
        <button onClick={() => setView('planos')} className={view === 'planos' ? 'active' : ''}>Planos</button>
        <button onClick={() => setView('financeiro')} className={view === 'financeiro' ? 'active' : ''}>Financeiro</button>
      </nav>
      <main className="admin-content">
        {view === 'clientes' && <ClientesManager />}
        {view === 'planos' && <PlanosManager />}
        {view === 'financeiro' && <FinanceiroManager />}
      </main>
    </div>
  );
}

// --- Componente do Formulário de Login do Admin (sem alterações) ---
function AdminLoginForm({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://localhost:3001/api/login', {
        email: email,
        senha: password,
      });

      if (response.data.is_admin) {
        const token = response.data.token;
        localStorage.setItem('admin_token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        onLoginSuccess();
      } else {
        setError('Acesso negado. Esta área é apenas para administradores.');
      }
    } catch (err) {
      setError('Email ou senha inválidos.');
      console.error('Erro no login:', err);
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-form">
        <h2>Login do Administrador</h2>
        <div className="input-group">
          <label htmlFor="email">Email</label>
          <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="input-group">
          <label htmlFor="password">Senha</label>
          <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p className="error-message">{error}</p>}
        <button type="submit">Entrar</button>
      </form>
    </div>
  );
}


// --- Componente Principal da Aplicação Admin (sem alterações) ---
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setIsLoggedIn(true);
    }
  }, []);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    delete axios.defaults.headers.common['Authorization'];
    setIsLoggedIn(false);
  };

  return (
    <div>
      {isLoggedIn ? <PainelAdmin onLogout={handleLogout} /> : <AdminLoginForm onLoginSuccess={handleLoginSuccess} />}
    </div>
  );
}

export default App;
