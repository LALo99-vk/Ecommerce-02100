import { Routes,Route } from 'react-router-dom';
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Products from "./pages/Products";




function App() {
  return (
    <>
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='/signup' element={<Signup />} />
      <Route path='/login' element={<Login />} />
      <Route path='/products' element={<Products />} />


    </Routes>
  
    </>
  )
}

export default App
