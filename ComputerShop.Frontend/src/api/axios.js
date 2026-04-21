import axios from "axios";
const agent = axios.create({
    baseURL: "https://localhost:7299/api",
});

agent.interceptors.request.use(config=>{
    const token = localStorage.getItem('token');
    if(token){
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
})
export default agent;