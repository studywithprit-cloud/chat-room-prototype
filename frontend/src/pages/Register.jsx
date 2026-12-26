import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/auth/register', { username, email, password });
      navigate('/login');
    } catch (err) {
      alert('Registration failed: ' + (err.response?.data?.message || 'Server unavailable'));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-8 text-white flex flex-col gap-4 max-w-sm mx-auto">
      <h2 className="text-2xl">Register</h2>
      <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="p-2 text-black" />
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="p-2 text-black" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="p-2 text-black" />
      <button className="bg-green-500 p-2">Register</button>
    </form>
  );
}
