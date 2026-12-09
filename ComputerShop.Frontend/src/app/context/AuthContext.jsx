import { jwtDecode } from "jwt-decode";
import { createContext, useContext, useEffect, useState } from "react";
import agent from "../../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({children}) =>{
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUserStats = async () => {
        try {
            const [wishlist, comparison, cart] = await Promise.all([
                agent.get("/wishlist/ids"),
                agent.get("/comparison/ids"),
                agent.get("/cart/ids")
            ]);
            
            localStorage.setItem("wishlistProducts", JSON.stringify(wishlist.data));
            localStorage.setItem("comparisonProducts", JSON.stringify(comparison.data));
            localStorage.setItem("cartCount", cart.data.length);
            
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error("Error fetching user info:", ex);
        }
    };
    const login = async (userData) => {
        const token = userData?.token;
        if(!token){
            console.error("Token not found");
            return;
        }
        localStorage.setItem('token', token);
        try {
            const decoded = jwtDecode(token);
            setUser(decoded);
            await fetchUserStats();
        } catch (ex) {
            console.error("Error decoding token:", ex);
        }
    };
    const logout = () => {
        localStorage.removeItem("wishlistProducts");
        localStorage.removeItem("comparisonProducts");
        localStorage.removeItem("cartCount");
        localStorage.removeItem('token');
        setUser(null);
        window.dispatchEvent(new Event("storage_updated"));
    };

    useEffect(()=>{
        const token = localStorage.getItem('token');
        if (token){
            try{
                const decoded = jwtDecode(token);
                if(decoded.exp*1000 > Date.now()){
                    setUser(decoded);
                }
                else{
                    logout();
                }
            }
            catch{
                logout();
            }
        }
        setLoading(false);
    }, []);

    
    return(
        <AuthContext.Provider value={{user, login, logout, loading}}>
            {children}
        </AuthContext.Provider>
    );
};
export const useAuth = () => useContext(AuthContext);