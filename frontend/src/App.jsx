
import { useEffect, useState } from "react";
import "./App.css"

function App() {

  const [user, setUser] = useState(null);

  // Check Login
  useEffect(() => {
    fetch("http://localhost:5000/profile", {
      credentials: "include"    // Send cookies
    })
      .then(res => res.json())
      .then(data => {
        if (data.loggedIn) setUser(data.user);
      });
  }, []);

  // Login
  const login = () => {
    window.location.href = "http://localhost:5000/auth/google";
  };

  // Logout
  const logout = () => {
    fetch("http://localhost:5000/logout", {
      credentials: "include"
    }).then(() => setUser(null));
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Google OAuth + JWT + Vite</h1>

      {user ? (
        <>
          <h2>Welcome {user.name}</h2>
          <h3>{user.email}</h3>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <button onClick={login}>Login With Google</button>
      )}
    </div>
  );
}

export default App;