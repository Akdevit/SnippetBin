import { nanoid } from "nanoid";

export const generateSlug = (length =8)=>{
    return nanoid(length) // length
}
