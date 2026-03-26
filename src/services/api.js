import axios from "axios";

const API = axios.create({
  baseURL: "https://localhost:7065/api"
});

export default API;