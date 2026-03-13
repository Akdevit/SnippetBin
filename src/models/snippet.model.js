import mongoose from 'mongoose'

const SnippetSchema = new mongoose.Schema({
    title:{
        type:String,
        trim:true,
         maxlength: 150,
    },
    slug:{
        type:String,
        required:true,
        unique: true,
        index: true,
    },
    content:{
        type:String,
        required:true
    },
    language:{
        type:String,
        default: "plaintext",
    },
    tags:[
        {
            type:String,
            trim:true
        }
    ],
    visibility:{
        type:String,
        enum:['public','private','unlisted'],
        default:'public'
    },
    expiresAt: {
      type: Date,
      default: null,
      index: { expires: 0 }
    },
    password:{
        type:String,
        default:null
    },
    views:{
        type:Number,
        default:0
    },
    maxViews:{
        type:Number,
        default:null
    },
    // createdBy:{
    //     type:mongoose.schema.types.objectId,
    //     ref:'User',
    //     default:null
    // }
},{timestamps:true});


const Snippet = mongoose.model('Snippet',SnippetSchema);
export default Snippet;