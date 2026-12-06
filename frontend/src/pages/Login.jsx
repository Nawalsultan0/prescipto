import { useState , useEffect } from 'react'
import { useContext } from 'react'
import { AppContext } from '../Context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const Login = () => {

     const [State , setState ] =  useState('Sign Up')
     const [email, setemail] = useState('')
     const [password, setpassword] = useState('')

     /// save token in the state so that  if it is avalaible so that when ever we can reload the website there will be no need to login again 
     const [name, setname] = useState('')

     const {backendUrl,token, settoken} = useContext(AppContext)
      
     const navigate = useNavigate();

     

    const  onSubmitHandler = async (event)=>{
     event.preventDefault();
     try {
      if(State === 'Sign Up'){
      const {data} = await axios.post(backendUrl + '/api/user/register', {name, password, email})
      if(data.success){
        localStorage.setItem('token',data.token);
        settoken(data.token);
      }else{
        toast.error(data.message)
      }
      }else{
        const {data} = await axios.post(backendUrl + '/api/user/login', {password, email})
      if(data.success){
        localStorage.setItem('token',data.token)
        settoken(data.token)

      }else{
        toast.error(data.message)
      }
      }
     } catch (error) {
       //console.log('error', error);
       toast.error(error.message)
     }
    } 
    
    useEffect(() => {
       if(token){
        navigate('/')
       }
     }, [token, navigate])
     
    
  return (
       <form onSubmit={onSubmitHandler} className=' min-h-[80vh] flex items-center '>
         
         <div  className=' flex flex-col gap-3 m-auto items-start  p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-zinc-600 text-sm shadow-lg ' >
            <p   className=' text-2xl font-semibold '> { State === 'Sign Up' ? "Create Account" : "Login" } </p>
            <p> Please { State === 'Sign Up' ? "sign up" : "log in" } to book appointment </p>
            {/*----------------------------  Name only req for creating an account -------------------------------------*/}
           {
             State === 'Sign Up'
              && 
               <div className='w-full'>
              <p>Full Name</p>
              <input className=' border border-zinc-300 rounded  w-full p-2 mt-1' type="text" onChange={(e)=>setname(e.target.value) } value={name}  required   />
            </div>
             

           }
            <div className='w-full' >
              <p>Eamil</p>
              <input className=' border border-zinc-300 rounded  w-full p-2 mt-1' type="email" onChange={(e)=>setemail(e.target.value) } value={email}  required   />
            </div>
            
            <div className='w-full' >
              <p>Password</p>
              <input className=' border border-zinc-300 rounded w-full p-2 mt-1' type="password" onChange={(e)=>setpassword(e.target.value) } value={password}  required   />
            </div>
             <button type='submit' className=' bg-primary text-white w-full py-2 rounded-md text-base'>
              { State === 'Sign Up' ? "Create Account" : "Login" }</button>
              {
                State === "Sign Up"
                ?<p>Already have an account? <span onClick={()=> setState('Login')} className=' text-primary underline cursor-pointer'>Login here</span> </p>
                :<p>Create a new account? <span  onClick={()=>setState('Sign Up')} className=' text-primary underline cursor-pointer'>Login here</span></p>
              }
            
         </div>


       </form>
    
    
  )
}

export default Login