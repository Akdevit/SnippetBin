import Snippet from "../models/snippet.model.js";
import { comparePassword, hashPassword } from "../utility/passwordHash.js";
import { generateSlug } from "../utility/slugGenerator.js";


// create snippet
const createSnippet = async (req , res)=>{
    try {
        const {
            title,
            content,
            language,
            tags,
            visibility,
            password,
            maxViews,
            expiresAt
        } = req.body;

        // check required
        if(!title || !content){
            return res.status(400).json({
                success:false,
                message:"Title and content is required"
            })
        }

        const snippetVisibility = visibility || 'public'

        // generate slug
        const slug = generateSlug();

        // password set 
        let passwordHash  = null ;
        if(snippetVisibility === 'private'){
            if(!password){
                return res.status(400)
                .json({
                    success:false,
                    message:"Password is required for private snippet"
                })
            }
            passwordHash  = await hashPassword(password);
        }
        /* expiry handling */

        let expires = null;

      if (expiresAt) {
         const now = new Date();

       const expiryMap = {
            "1h": 60 * 60 * 1000,
            "1d": 24 * 60 * 60 * 1000,
            "7d": 7 * 24 * 60 * 60 * 1000,
        };

          if (expiryMap[expiresAt]) {
         expires = new Date(now.getTime() + expiryMap[expiresAt]);
         } else {
           return res.status(400).json({
             success: false,
             message: "Invalid expiresAt value. Use: 1h, 1d, or 7d"
           });
        }
       
        }  
        const snippetData = {
            title,
            content,
            language,
            tags,
            visibility:snippetVisibility,
            password :passwordHash,
            maxViews,
            expiresAt:expires,
            slug
        };

        const snippet = await Snippet.create(snippetData)

        return res.status(201).json({
         success: true,
         message: "Snippet created successfully",
         data: {
          id: snippet._id,
          slug: snippet.slug,
          url: `/v1/api/snippets/${snippet.slug}`
         }
       });
        
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
    }
}

// get snippet by id
const getSnippetById = async(req,res)=>{
    try {

        const {slug} = req.params;

        if(!slug){
            return res.status(400)
            .json({
                success:false,
                message:'slug required'
            })
        }

         // find snippet by slug
        const snippet = await Snippet.findOne({slug}).select('-password');
        if(!snippet) return res.status(400).json({success:false,message:'snippet not found'});

         // Delete expired snippet
        if(snippet.expiresAt && snippet.expiresAt < new Date()){
          await Snippet.findByIdAndDelete(snippet._id);  // cleanup
          return res.status(410).json({success:false, message:'snippet expired'})
        }

        if(snippet.visibility === 'private'){
           return res.status(403).json({
               success: false,
               message: 'This snippet is private. Please verify password first.',
               data: {
                   title: snippet.title,
                   visibility: snippet.visibility,
                   slug: snippet.slug
               }
           });
        }

        // views exceended
        if(snippet.maxViews && snippet.views >= snippet.maxViews){
            return res.status(400).json({success:false, message:'snippet expired or view limit exceeded'})
        }

        // increase view count
        snippet.views +=1;
        await snippet.save();

        return res.status(200).json({
            success:true,
            data:snippet
        })
         
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
    }
}

// verify password unloack snippet
const VerifyPassword = async(req,res)=>{
    try {
        const {slug} = req.params;
        const {password} = req.body;
        
        if(!slug) return res.status(400).json({success:false, message:'Slug is required'})
        if(!password) return res.status(400).json({success:false, message:'Password is required'});

        // find snippet
        const snippet = await Snippet.findOne({slug})
        if(!snippet) return res.status(400).json({success:false, message:'Snippet not found'});

        // expiry check
        if(snippet.expiresAt && snippet.expiresAt < new Date()){
            await Snippet.findByIdAndDelete(snippet._id);
            return res.status(400).json({
                success:false, message:'Snippet expired'
            });
        }

        // max views check
        if(snippet.maxViews && snippet.views >= snippet.maxViews){
            return res.status(400).json({
                success:false, message:'View limit exceeded'
            });
        }

        // password verify
        if(snippet.visibility !== 'private'){
            return res.status(400).json({
                success:false, message:'This snippet is not private'
            });
        }

        // check snippet visibility
        if(snippet.visibility === 'private'){
            if(!password){
                return res.status(400).json({success:false, message:'Password is required'})
            }
            const isMatch = await comparePassword(password, snippet.password)
            console.log("match::::",isMatch,password,snippet.password)
            if(!isMatch) return res.status(400).json({success:false, message:'Invalid Password'})
        }

        // increment views
        snippet.views += 1;
        await snippet.save();

        const snippetData = snippet.toObject();
        delete snippetData.password;

        return res.status(200).json({success:true, message:'Snippet unlocked', data:snippetData})

    } catch (error) {
         return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
    }
}

// get all snippets with pagination
const GetAllSnippets = async(req, res)=>{
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const search = req.query.search || '';
        const skip = (page - 1) * limit;

        // serach filter
        const searchFilter = search ?
        {
            $or:[
                { title:{ $regex : search ,$options: 'i'} },
                { language:{ $regex : search ,$options: 'i'} },
                { visibility:{ $regex : search ,$options: 'i'} },
            ] 
        }:{}

        const baseFilter = { visibility: 'public' };
        const finalFilter = { ...baseFilter, ...searchFilter };

        // total count
        const TotalCount = await Snippet.countDocuments(searchFilter);

        // find all snippets
        const snippet = await Snippet.find(finalFilter)
        .sort({createdAt:-1})
        .skip(skip)
        .limit(limit)
        .select('-password')

        const response = {
            data: snippet,
           pagination: {
             currentPage: page,
             totalPages: Math.ceil(TotalCount / limit),
             totalItems: TotalCount,
             itemsPerPage: limit,
             hasNextPage: page < Math.ceil(TotalCount / limit),
             hasPrevPage: page > 1
        }
    }

    return res.status(200).json({success:true,message:'fetch data',data:response})
        
    } catch (error) {
         return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
    }
}

// delete snippet
const deleteSnippet = async(req,res)=>{
    try {
        const {id} = req.params;

        if(!id){
            return res.status(400).json({success:false, message:'snippet id is required'}) 
        }

        const snippet = await Snippet.findByIdAndDelete(id);
        if(!snippet) return res.status(400).json({success:false, message:'snippet not found'})

        return res.status(200).json({success:true, message:'snippet deleted successfully'})
    } catch (error) {
         return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
    }
}

// update snippet
const updateSnippet = async(req,res)=>{
    try {
        const {id} = req.params;
        const {
            title,
            content,
            language,
            tags,
            visibility,
            password,
            maxViews,
            expiresAt
        } = req.body;

        if(!id) return res.status(400).json({
            success:false, message:'snippet id is required'});

         const updateData = {};

         if(title) updateData.title = title;
         if(content) updateData.content = content;
         if(language) updateData.language = language;
         if (tags) updateData.tags = tags;
         if(visibility) updateData.visibility = visibility;
         if(maxViews) updateData.maxViews = maxViews;

         if (Object.keys(updateData).length === 0) {
           return res.status(400).json({
             success: false,
             message: "At least one field is required to update"
           });
        }

      if(visibility === 'private'){
       if(!password) return res.status(400).json({
           success:false, 
           message:'Password required when changing to private'
       });
       updateData.password = await hashPassword(password);
      }

      if(visibility === 'public'){
          updateData.password = null;  
      }


        let expires = undefined;

     if (expiresAt !== undefined) {

       if (expiresAt === null) {
         // expiry remove
         expires = null;
       } else {

        const now = new Date();

        const expiryMap = {
          "1h": 60 * 60 * 1000,
          "1d": 24 * 60 * 60 * 1000,
          "7d": 7 * 24 * 60 * 60 * 1000,
        };

       if (expiryMap[expiresAt]) {
         expires = new Date(now.getTime() + expiryMap[expiresAt]);
         } else {
           return res.status(400).json({
             success: false,
             message: "Invalid expiresAt value. Use: 1h, 1d, or 7d"
           });
        }
     }
   }

      if (expires !== undefined) {
        updateData.expiresAt = expires;
      }

        const updateSnippet = await Snippet.findByIdAndUpdate(
            id,
            {$set:updateData},
            {new:true}
        )

        if(!updateSnippet) return res.status(400).json({success:false, message:'snippet not found'})

        return res.status(200).json({
          success: true,
          message: "Snippet updated successfully",
          data: updateSnippet
       });

    } catch (error) {
          return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error.message
        })
    }
}

export {
    createSnippet,
    getSnippetById,
    VerifyPassword,
    GetAllSnippets,
    deleteSnippet,
    updateSnippet
}