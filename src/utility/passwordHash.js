import bcrypt from "bcrypt";

const SALT_ROUDE = 10;

export const hashPassword  = async(password)=>{
    if(!password) return null;
    const hashedPassword = await bcrypt.hash(password,SALT_ROUDE);
    return hashedPassword;

}

export const comparePassword  = async (password,hash)=>{
    if(!password||!hash) return null;
    const isMatch  = await bcrypt.compare(password , hash);
    return isMatch
}