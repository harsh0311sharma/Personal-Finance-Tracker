import React, { useState } from 'react'
import "./Login.css"
const Login = ({onLogin}) => {
    const[email,setEmail] = useState("")
    const[password,setPassword] = useState("")
     //const[error,setError] = useState("")
    const handleLogin = (e)=>{
        e.preventDefault();
        
        if(email==="admin@gmail.com" && password === "1234" ){
            onLogin();
        }else{
            // setError("Invaild email or password")
            alert("Invalid email or password")
            setPassword("")
        }
    }
  return (
    <div className='login-container'>
      <h1>Welcome back user!</h1>
      <p>Login to your account </p>
      <form onSubmit={handleLogin}>
        <input type="email" 
        placeholder='Enter Email'
        value = {email}
        onChange={(e)=>setEmail(e.target.value)} />
        <input type="password"
         placeholder='Eneter Password'
         value = {password}
        //  {error && <p className="error-message">{error}</p>}
         onChange={(e)=>setPassword(e.target.value)} />
        <button type='submit'>Login</button>
      </form>
    </div>
  )
}

export default Login
