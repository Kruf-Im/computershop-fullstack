import axios from "axios";
const agent = axios.create({
    baseURL: "/api",
});

agent.interceptors.request.use(config=>{
    const token = localStorage.getItem('token');
    if(token){
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
})
export default agent;