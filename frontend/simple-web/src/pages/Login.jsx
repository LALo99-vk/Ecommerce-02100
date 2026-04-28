import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login(){
    const navigate = useNavigate();

    const [form , setForm] = useState({
        email : "",
        password : ""
    })



    const handleChange = (e) =>{
        setForm({
            ...form,
            [e.target.name] : e.target.value
        });

    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Login request failed");
      }

      const data = await response.json();
      console.log(data);
      alert("login successful");
      localStorage.setItem("isLoggedIn", "true");
      navigate("/products");
    } catch (err) {
      console.error(err);
      alert("login failed");
    }
  };


    return (
        <>
        <form onSubmit={handleSubmit}>
            <h2>Login Page </h2>

        <input
        type="email"
        name="email"
        placeholder="Email"
        onChange={handleChange}
        />

        <input
        type="password"
        name="password"
        placeholder="Password"
        onChange={handleChange}
        />

        <button type="submit">Login</button>


        </form>
        </>
    )
}

export default Login;