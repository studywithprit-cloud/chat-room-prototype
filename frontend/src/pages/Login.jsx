import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      alert('Login failed: ' + (err.response?.data?.message || 'Server unavailable'));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-8 text-white flex flex-col gap-4 max-w-sm mx-auto">
      <h2 className="text-2xl">Login</h2>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="p-2 text-black" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="p-2 text-black" />
      <button className="bg-blue-500 p-2">Login</button>
    </form>
  );
}
