
import { useContext } from "react";
import {ToastContainer, toast } from 'react-toastify';
import { AppContext } from "./context/AppContext";
import { AdminContext } from "./context/AdminContext";
import Navbar from "./coponents/Navbar";
import Sidebar from "./coponents/Sidebar";
import { Route, Routes } from "react-router-dom";
import Dashborad from "./pages/Admin/Dashborad";
import AllApointments from "./pages/Admin/AllApointments";
import AddDoctor from "./pages/Admin/AddDoctor";
import DoctorsList from "./pages/Admin/DoctorsList";
import Login from "./pages/Doctor/Login";
import { DoctorContext } from "./context/DoctorContext";
import DoctorDashboard from "./pages/Doctor/DoctorDashboard";
import DoctorAppointments from "./pages/Doctor/DoctorAppointments";
import DoctorProfile from "./pages/Doctor/DoctorProfile";

 
const App = () => {

   const {aToken} = useContext(AdminContext);
   const {dToken} = useContext(DoctorContext);

  return aToken || dToken ?(
    <div className=" bg-[#F8F9FD]" >
      <ToastContainer/>
      <Navbar/>
      <div className="  flex items-start" >
        <Sidebar/>
        <Routes>
            {/* Admn pannel  */}
          <Route  path='/' element={<></>}/>
          <Route  path='/admin-dashborad' element={<Dashborad/>}/>
          <Route  path='/all-apointments' element={<AllApointments/>}/>
          <Route  path='/add-doctor' element={<AddDoctor/>}/>
          <Route  path='/doctor-list' element={<DoctorsList/>}/>

           {/* doctor  pannel  */}
              <Route  path='/doctor-dashboard' element={<DoctorDashboard/>}/>
              <Route  path='/doctor-appointment' element={<DoctorAppointments/>}/>
              <Route  path='/doctor-profile' element={<DoctorProfile/>}/>



        </Routes>
      </div>  
       </div>
  ) :(
    <>
    <Login/>   
    <ToastContainer/>
    </>
  )
}

export default App   