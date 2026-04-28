import { useState } from "react";
import { Link } from 'react-router-dom';

function Signup(){
    const [form , setForm] = useState({
        email : "",
        password: "",
        firstName: "",
        lastName : "",
        contactNumber: ""
    })

    const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Signup request failed");
      }

      const data = await response.text();
      console.log(data);
      alert("Signup successful");
    } catch (err) {
      console.error(err);
      alert("Signup failed");
    }
  };



    return (
    <form onSubmit={handleSubmit}>
      <h2>User Signup</h2>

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
      <input
        type="name"
        name="firstName"
        placeholder="firstname"
        onChange={handleChange}
      />

      <input
        type="name"
        name="lastName"
        placeholder="lastname"
        onChange={handleChange}
      />

      <input
        type="number"
        name="contactNumber"
        placeholder="contact-number"
        onChange={handleChange}
      />

      <button type="submit">Login</button>


      <p style={{ marginTop: '20px', textAlign: 'center' }}>
        Already have an account?{' '}
        <Link 
          to="/Login" 
          style={{ color: '#007bff', fontWeight: 'bold', textDecoration: 'none' }}
        >
          Log In
        </Link>
      </p>
    </form>
  );
}

export default Signup;
