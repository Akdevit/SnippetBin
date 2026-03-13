import express from "express"
import { 
     createSnippet,
     getSnippetById,
     VerifyPassword,
     GetAllSnippets,
     deleteSnippet,
     updateSnippet
 } from "../controllers/snippet.controller.js"

const Router = express.Router()


Router.post('/create',createSnippet)
Router.get('/snippets',GetAllSnippets)
Router.get('/snippets/:slug',getSnippetById)
Router.put('/snippets/:id',updateSnippet)
Router.post('/verify/:slug',VerifyPassword)
Router.delete('/delete/:id',deleteSnippet)

export default Router;