import { Sidebar } from "lucide-react";
import Navbar from "@/srccomponets/Navbar";
import Sidebar from "@/srccomponets/Sidebar";
import TakCard from "@/srccomponets/TaskCard";

function Dashboard() {
    return(
        <>
        <Navbar/>
        <Sidebar/>
        <TakCard/>
        </>

    )
}
    export default Dashboard;