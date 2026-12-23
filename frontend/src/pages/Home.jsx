import { useAuth } from "../contexts/AuthContext";

export default function Home() {
  const { user, logout } = useAuth();
  return (
    <div className="text-white p-6">
      <h1 className="text-3xl">Welcome {user?.username} 👋</h1>
      <button className="mt-4 bg-red-500 p-2" onClick={logout}>Logout</button>
    </div>
  );
}
