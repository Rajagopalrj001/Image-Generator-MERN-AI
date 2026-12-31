import axios from "axios";

const defaultBaseURL =
  process.env.NODE_ENV === "production"
    ? "/api/"
    : "http://localhost:9000/api/";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || defaultBaseURL,
});

export const GetPosts = async () => await API.get("/post/");
export const CreatePost = async (data) => await API.post("/post/", data);
export const GenerateAIImage = async (data) => await API.post("/generateImage/", data);
export const EnhancePrompt = async (data) => await API.post("/generateImage/enhance", data);
export const SendChatMessage = async (data) => await API.post("/chat/", data);
