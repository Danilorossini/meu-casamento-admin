// src/App.js - PAINEL DO ADMINISTRADOR (Versão Final)

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// --- Componente do Painel de Admin (agora com a lista de clientes) ---
function PainelAdmin({ onLogout }) {
  const [casais, setCasais] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const buscarCasais = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/admin/casais');
        setCasais(response.data);
      } catch (err) {
        setError("Não foi possível carregar a lista de clientes.");
        console.error("Erro ao buscar a lista de casais:", err);
      } finally {
        setLoading(false);
      }
    };
    buscarCasais();
  }, []); // O array vazio garante que a busca aconteça apenas uma vez

  if (loading) return <p style={{ padding: '20px' }}>Carregando clientes...</p>;
  if (error) return <p style={{ padding: '20px', color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Painel do Administrador</h1>
      <p>Aqui está a lista de todos os seus clientes cadastrados.</p>
      <button onClick={onLogout} style={{ marginBottom: '20px', padding: '10px', cursor: 'pointer', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px' }}>Sair</button>
      
      {casais.length === 0 ? (
        <p>Nenhum cliente cadastrado ainda.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f2f2f2' }}>
              <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>ID</th>
              <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Nome do Casal</th>
              <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Data de Cadastro</th>
            </tr>
          </thead>
          <tbody>
            {casais.map(casal => (
              <tr key={casal.id}>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{casal.id}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{casal.nome_completo}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{casal.email}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{new Date(casal.data_criacao).toLocaleDateString('pt-BR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// --- Componente do Formulário de Login do Admin ---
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
    <div style={{ padding: '50px', maxWidth: '400px', margin: 'auto', border: '1px solid #ccc', borderRadius: '8px', marginTop: '50px' }}>
      <form onSubmit={handleSubmit}>
        <h2 style={{textAlign: 'center'}}>Login do Administrador</h2>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="email" style={{ display: 'block', marginBottom: '5px' }}>Email</label>
          <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="password" style={{ display: 'block', marginBottom: '5px' }}>Senha</label>
          <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
        </div>
        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
        <button type="submit" style={{ width: '100%', padding: '12px', cursor: 'pointer', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', fontSize: '16px' }}>Entrar</button>
      </form>
    </div>
  );
}


// --- Componente Principal da Aplicação Admin ---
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