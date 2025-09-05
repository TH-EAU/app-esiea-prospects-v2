import axios from "axios";

export const getAllExhibitionsFromHubspot = async () => {
    return (await axios.get(`http://localhost:4000/exhibitions`))
}
