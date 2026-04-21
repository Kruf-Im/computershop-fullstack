import Header from "./header";
import Footer from "./footer";
import {Outlet} from "react-router-dom"
export default function Root(){
    return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="flex-1 w-full">
        <Outlet /> 
      </main>
      <Footer />
    </div>
  );
}